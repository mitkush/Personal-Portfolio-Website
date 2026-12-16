class CreatePortfolioDocuments < ActiveRecord::Migration[8.1]
  def change
    create_table :portfolio_documents do |t|
      t.string :key, null: false, default: "portfolio"
      t.json :draft, null: false
      t.json :published, null: false
      t.integer :lock_version, null: false, default: 0
      t.datetime :published_at, null: false
      t.timestamps
    end
    add_index :portfolio_documents, :key, unique: true
  end
end
