seed = JSON.parse(Rails.root.join("../site/content.json").read)
PortfolioDocument.find_or_create_by!(key: "portfolio") do |document|
  document.draft = seed
  document.published = seed
  document.published_at = Time.current
end
