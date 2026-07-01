import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4000 ;

app.use(express.json());

app.get("/health" , (req ,res) => {
    return res.status(200).json({
        message : "Server is healthy"
    })
})

app.get("/assignments" , async(req,res) => {
    let result
    try{
        result = await connectionPool.query(
        `select * from assignments`
    )
    }catch(e){
        return res.status(500).json({
            message : "Server could not read assignment because database connection"
        })
    }
    return res.status(200).json({
        data : result.rows
    })
})

app.get("/assignments/:assignmentId", async (req,res) => {
    //1. หา Params Id
    const assignmentId = Number(req.params.assignmentId)
    console.log(`assignment ID : ${assignmentId}`)

    // 2. Query data
    
    try{
        const result = await connectionPool.query(
            `SELECT * 
            FROM assignments
            WHERE assignment_id = $1`,
            [assignmentId]
        )
        console.log(`get assignment row : ${result.rows.length}`)

        if(result.rows.length === 0){
            return res.status(404).json({
                message : " Server could not find a requested assignment"
            })
        }
        return res.status(200).json({
            data : result.rows[0]
        })
    }catch(error){
        return res.status(500).json({
            message : "Server could not read assignment because database connection"
        })
    }

})

app.put("/assignments/:assignmentId", async (req,res) => {
    //1. หา Params Id
    const assignmentId = req.params.assignmentId
    console.log(`assignment ID : ${assignmentId}`)

    // 2. Query data
    const updateAssignment = {
        ...req.body,
        updated_at: new Date()
    }
    try{
        const result = await connectionPool.query(
            `
            UPDATE assignments
            SET title = $1,
                content = $2,
                category = $3,
                updated_at = $4
            WHERE assignment_id = $5
            RETURNING *
            `,
            [
                updateAssignment.title,
                updateAssignment.content, 
                updateAssignment.category, 
                updateAssignment.updated_at,
                assignmentId,
            ]
        )

        if(result.rows.length === 0){
            return res.status(404).json({
                message : " Server could not find a requested assignment to update"
            })
        }
        return res.status(200).json({
            message : "Updated assignment successfully"
        })
    }catch(error){
        return res.status(500).json({
            message : "Server could not update assignment because database connection"
        })
    }

})

app.delete("/assignments/:assignmentId", async (req,res) => {
    //1. หา Params Id
    const assignmentId = req.params.assignmentId
    console.log(`assignment ID : ${assignmentId}`)

    // 2. Query data
    try{
        const result = await connectionPool.query(
            `
            DELETE FROM assignments
            WHERE assignment_id = $1
            RETURNING *
            `,
            [
                assignmentId
            ]
        )

        if(result.rows.length === 0){
            return res.status(404).json({
                message : " Server could not find a requested assignment to delete"
            })
        }
        return res.status(200).json({
            message : "Deleted assignment successfully"
        })
    }catch(error){
        return res.status(500).json({
            message : "Server could not delete assignment because database connection"
        })
    }

})






app.listen(port,() => {
    console.log(`Server is running at ${port}`)
})