Rails.application.routes.draw do
  root "admin#show"
  get "/admin", to: "admin#show", as: :admin
  get "/sign-in", to: "sessions#new", as: :sign_in
  post "/sign-in", to: "sessions#create"
  delete "/session", to: "sessions#destroy", as: :session
  get "/admin/projects/new", to: "admin#project", as: :new_project
  get "/admin/projects/:slug", to: "admin#project", as: :edit_project
  post "/admin/projects", to: "admin#save_project", as: :save_project
  delete "/admin/projects/:slug", to: "admin#remove_project", as: :remove_project
  patch "/admin/profile", to: "admin#save_profile", as: :save_profile
  post "/admin/publish", to: "admin#publish", as: :publish
  post "/admin/rebuild", to: "admin#rebuild", as: :rebuild
  get "/api/portfolio", to: "admin#published"
  get "/up", to: "rails/health#show"
end
