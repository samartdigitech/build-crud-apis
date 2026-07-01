import * as pg from "pg";

const {Pool} = pg ;
const connectionPool = new Pool({
    connectionString : "postgresql://postgres:samartnuanpaksee@localhost:5433/build-assignment-api"
})

export default connectionPool