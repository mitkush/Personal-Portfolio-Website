class AdminController < ApplicationController
  before_action :private_response
  before_action :require_owner, except: :published
  before_action :load_document
  rescue_from ActiveRecord::StaleObjectError, with: :stale_draft
  rescue_from ActiveRecord::RecordInvalid, JSON::ParserError, ArgumentError, with: :invalid_draft

  PROJECT_TEXT = %w[slug title kind category role headline summary context ownership outcome link linkLabel].freeze
  PROFILE_TEXT = %w[name email github linkedin].freeze

  def show
  end

  def project
    @project = params[:slug] ? projects.find { |item| item["slug"] == params[:slug] } : {}
    return head :not_found unless @project

    @original_slug = @project["slug"]
    @position = @original_slug ? projects.index(@project) + 1 : projects.length + 1
  end

  def save_project
    verify_version!
    input = params.require(:project)
    entry = input.permit(*PROJECT_TEXT).to_h
    %w[stack highlights].each do |field|
      entry[field] = input[field].to_s.lines.map(&:strip).reject(&:empty?)
    end
    entry["details"] = JSON.parse(input[:details].to_s)
    entry["workflow"] = JSON.parse(input[:workflow]) if input[:workflow].present?
    original = params[:original_slug].presence
    change_draft do
      if original
        entry["slug"] = original
        raise ArgumentError, "Project no longer exists." unless projects.any? { |item| item["slug"] == original }
        projects.reject! { |item| item["slug"] == original }
      end
      position = Integer(params[:position].to_s, 10).clamp(1, projects.length + 1)
      projects.insert(position - 1, entry)
    end
  rescue ActiveRecord::RecordInvalid, JSON::ParserError, ArgumentError => error
    @error = error.message
    @project = entry
    @form_input = input
    @position = params[:position]
    @original_slug = original || params[:original_slug].presence
    @document.reload
    render :project, status: :unprocessable_content
  end

  def remove_project
    change_draft do
      raise ArgumentError, "Project no longer exists." unless projects.reject! { |item| item["slug"] == params[:slug] }
    end
  end

  def save_profile
    input = params.require(:profile)
    change_draft do
      @document.draft.merge!(input.permit(*PROFILE_TEXT).to_h)
      @document.draft["additional_work"] = JSON.parse(input[:additional_work].to_s)
    end
  end

  def publish
    verify_version!
    @document.publish!
    notice = if SiteRebuild.configured?
      "Published snapshot updated. #{request_public_build}"
    else
      "Published snapshot updated. Rebuild the public site to apply it."
    end
    redirect_to admin_path, notice: notice, status: :see_other
  end

  def rebuild
    return head :not_found unless SiteRebuild.configured?

    redirect_to admin_path, notice: request_public_build, status: :see_other
  end

  def published
    render json: @document.published
  end

  private

  def request_public_build
    SiteRebuild.request!
    "The hosting provider accepted the rebuild request. Check the deploy status before sharing the changes."
  rescue SiteRebuild::Failed
    "The published snapshot is saved. The rebuild request could not be confirmed. Check the hosting dashboard, then request another build if needed."
  end

  def projects
    @document.draft.fetch("projects")
  end

  def load_document
    @document = PortfolioDocument.find_by(key: "portfolio")
    head :service_unavailable unless @document
  end

  def verify_version!
    return if params[:version].to_s == @document.lock_version.to_s

    raise ActiveRecord::StaleObjectError.new(@document, "update")
  end

  def change_draft
    verify_version!
    yield
    @document.save!
    redirect_to admin_path, notice: "Draft saved.", status: :see_other
  end

  def stale_draft
    @document.reload
    @error = "The draft changed in another tab. Review the latest version before editing again."
    render :show, status: :conflict
  end

  def invalid_draft(error)
    @document.reload
    @error = error.message
    render :show, status: :unprocessable_content
  end
end
