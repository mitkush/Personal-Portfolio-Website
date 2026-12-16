class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception

  private

  def require_owner
    authenticated = session[:owner_fingerprint] == owner_fingerprint && owner_fingerprint.present?
    redirect_to sign_in_path unless authenticated
  end

  def owner_fingerprint
    digest = ENV["ADMIN_PASSWORD_DIGEST"]
    Digest::SHA256.hexdigest(digest) if digest.present?
  end

  def private_response
    response.headers["Cache-Control"] = "no-store"
  end
end
