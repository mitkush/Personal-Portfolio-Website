require_relative "boot"
require "rails"
require "active_record/railtie"
require "action_controller/railtie"
Bundler.require(*Rails.groups)

module PortfolioCMS
  class Application < Rails::Application
    config.load_defaults 8.1
    config.eager_load = Rails.env.production?
    config.public_file_server.enabled = true
    config.force_ssl = Rails.env.production?
    config.assume_ssl = Rails.env.production? && ENV["TRUST_TLS_PROXY"] == "1"
    config.cache_store = :memory_store
    config.session_store :cookie_store, key: "_portfolio_admin", same_site: :lax,
      secure: Rails.env.production?, expire_after: 28_800
    config.filter_parameters += [:password, :payload]
    config.content_security_policy do |policy|
      policy.default_src :self
      policy.object_src :none
      policy.base_uri :none
      policy.form_action :self
      policy.frame_ancestors :none
    end
  end
end
