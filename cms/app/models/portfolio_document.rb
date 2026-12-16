require "json_schemer"

class PortfolioDocument < ActiveRecord::Base
  SCHEMA = JSONSchemer.schema(JSON.parse(Rails.root.join("../shared/content.schema.json").read))
  RESERVED_SLUGS = %w[index shriffle-erp].freeze

  validate :validate_draft

  def publish!
    update!(published: draft.deep_dup, published_at: Time.current)
  end

  private

  def validate_draft
    SCHEMA.validate(draft).first(12).each do |error|
      errors.add(:draft, "#{error.fetch('data_pointer')} #{error.fetch('error')}")
    end
    return if errors.any?

    slugs = draft.fetch("projects").pluck("slug")
    if slugs.uniq.length != slugs.length || (slugs & RESERVED_SLUGS).any?
      errors.add(:draft, "project slugs must be unique and cannot use reserved paths")
    end
  end
end
