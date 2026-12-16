require "bcrypt"

class SessionsController < ApplicationController
  before_action :private_response
  rate_limit to: 8, within: 5.minutes, only: :create

  def new
  end

  def create
    digest = ENV["ADMIN_PASSWORD_DIGEST"]
    password = params[:password].to_s
    if digest.present? && password.bytesize.between?(1, 72) && BCrypt::Password.new(digest).is_password?(password)
      reset_session
      session[:owner_fingerprint] = owner_fingerprint
      redirect_to admin_path, status: :see_other
    else
      @error = "The password was not accepted."
      render :new, status: :unprocessable_content
    end
  rescue BCrypt::Errors::InvalidHash
    head :service_unavailable
  end

  def destroy
    reset_session
    redirect_to sign_in_path, status: :see_other
  end
end
