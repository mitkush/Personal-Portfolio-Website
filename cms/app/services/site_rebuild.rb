require "net/http"
require "uri"

class SiteRebuild
  class Failed < StandardError; end

  CLOUDFLARE_PATH = %r{\A/client/v4/pages/webhooks/deploy_hooks/[a-zA-Z0-9_-]{1,128}\z}
  RENDER_PATH = %r{\A/deploy/srv-[a-zA-Z0-9-]{1,128}\z}
  RENDER_QUERY = /\Akey=[a-zA-Z0-9_-]{1,256}\z/

  def self.configured?
    ENV["PUBLIC_SITE_DEPLOY_HOOK_URL"].present?
  end

  def self.request!
    uri = URI.parse(ENV.fetch("PUBLIC_SITE_DEPLOY_HOOK_URL"))
    raise Failed, "Invalid build hook configuration." unless supported_hook?(uri)

    response = Net::HTTP.start(uri.host, 443, use_ssl: true, open_timeout: 4, read_timeout: 5, write_timeout: 5) do |http|
      http.request(Net::HTTP::Post.new(uri.request_uri))
    end
    raise Failed, "The hosting provider did not accept the build request." unless response.is_a?(Net::HTTPSuccess)
  rescue URI::InvalidURIError, IOError, SystemCallError, SocketError, Timeout::Error,
         OpenSSL::SSL::SSLError, Net::HTTPBadResponse
    # Transport errors can contain the hook URL. Never expose the original error.
    raise Failed, "Could not confirm the build request.", cause: nil
  end

  def self.supported_hook?(uri)
    return false unless secure_endpoint?(uri)

    case uri.host
    when "api.cloudflare.com"
      uri.query.nil? && CLOUDFLARE_PATH.match?(uri.path)
    when "api.render.com"
      RENDER_PATH.match?(uri.path) && RENDER_QUERY.match?(uri.query.to_s)
    else
      false
    end
  end
  def self.secure_endpoint?(uri)
    uri.is_a?(URI::HTTPS) && uri.port == 443 && uri.userinfo.nil? && uri.fragment.nil?
  end
  private_class_method :supported_hook?, :secure_endpoint?
end
