import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable("wallet_bindings", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("chain_type", 32).notNullable();
    table.string("wallet_address", 255).notNullable();
    table.boolean("verified").notNullable().defaultTo(false);
    table.datetime("verified_at").nullable();
    table.unique(["user_id", "chain_type", "wallet_address"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTableIfExists("wallet_bindings");
}
