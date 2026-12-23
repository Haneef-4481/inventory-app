import { Pool } from "pg";
console.log(process.env.connectionString);
export default new Pool({
  connectionString: process.env.connectionString,
});

