ENV["RAILS_ENV"] = "test"
require_relative "../config/environment"
require "rails/test_help"
require "securerandom"

class PublishingTest < ActionDispatch::IntegrationTest
  setup do
    @password = SecureRandom.hex(24)
    ENV["ADMIN_PASSWORD_DIGEST"] = BCrypt::Password.create(@password).to_s
    Rails.application.load_seed
    @document = PortfolioDocument.find_by!(key: "portfolio")
  end

  teardown do
    ENV.delete("ADMIN_PASSWORD_DIGEST")
  end

  test "the owner can edit work and publish it separately from the draft" do
    get "/admin"
    assert_redirected_to "/sign-in"
    get "/sign-in"
    post "/sign-in", params: {password: @password, authenticity_token: token("/sign-in")}
    assert_response :see_other

    get "/admin/projects/new"
    assert_response :success
    assert_select "label", text: "Title"
    project = @document.draft.fetch("projects").first.deep_dup.merge(
      "slug" => "test-story", "title" => "A new project",
      "stack" => "Rails", "highlights" => "Project highlight",
      "details" => '[["Implementation","A specific contribution"]]',
      "link" => "", "linkLabel" => ""
    )
    post "/admin/projects", params: {
      project: project, position: "1", version: @document.lock_version,
      authenticity_token: token("/admin/projects")
    }
    assert_response :see_other
    assert_equal "test-story", @document.reload.draft.fetch("projects").first.fetch("slug")

    get "/api/portfolio"
    assert_response :success
    refute_includes response.body, "test-story"

    get "/admin"
    assert_response :success
    post "/admin/publish", params: {version: @document.lock_version, authenticity_token: token("/admin/publish")}
    assert_response :see_other

    get "/api/portfolio"
    assert_equal "test-story", response.parsed_body.fetch("projects").first.fetch("slug")

    get "/admin/projects/test-story"
    assert_response :success
    delete "/admin/projects/test-story", params: {
      version: @document.reload.lock_version,
      authenticity_token: token("/admin/projects/test-story")
    }
    assert_response :see_other
    refute_includes @document.reload.draft.fetch("projects").pluck("slug"), "test-story"
    assert_includes @document.published.fetch("projects").pluck("slug"), "test-story"
  end

  private

  def token(action)
    Nokogiri::HTML(response.body).at_css(%(form[action="#{action}"] input[name="authenticity_token"]))["value"]
  end
end
