require "net/http"
require "uri"

class NetlifyBuild
  class Failed < StandardError; end

  HOST = "api.netlify.com"
  HOOK_PATH = %r{\A/build_hooks/[a-zA-Z0-9_-]{1,128}\z}

  def self.configured?
    ENV["NETLIFY_BUILD_HOOK_URL"].present?
  end

  def self.request!
    uri = URI.parse(ENV.fetch("NETLIFY_BUILD_HOOK_URL"))
    unless uri.is_a?(URI::HTTPS) && uri.host == HOST && uri.port == 443 &&
           uri.userinfo.nil? && uri.query.nil? && uri.fragment.nil? && HOOK_PATH.match?(uri.path)
      raise Failed, "Invalid build hook configuration."
    end

    response = Net::HTTP.start(HOST, 443, use_ssl: true, open_timeout: 4, read_timeout: 5, write_timeout: 5) do |http|
      http.request(Net::HTTP::Post.new(uri.path))
    end
    raise Failed, "Netlify did not accept the build request." unless response.is_a?(Net::HTTPSuccess)
  rescue URI::InvalidURIError, IOError, SystemCallError, SocketError, Timeout::Error,
         OpenSSL::SSL::SSLError, Net::HTTPBadResponse
    # Transport errors can contain the hook path. Never put the original error in logs or UI.
    raise Failed, "Could not confirm the Netlify build request.", cause: nil
  end
end
