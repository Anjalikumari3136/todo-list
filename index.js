import express from 'express';
import path from 'path';
import {MongoClient, ObjectId} from 'mongodb';

const app=express();
const publicPath=path.resolve('public');
app.use(express.static(publicPath));
app.set('view engine','ejs');

const dbName="node-project";
const collectionName="todo"
const url="mongodb://localhost:27017"
const client=new MongoClient(url)

const connection= async()=>{
    const connect= await client.connect();
    return await connect.db(dbName)

}
app.use(express.urlencoded({extended:false}))

app.get('/', async (req, res) => {
    const db=await connection();
    const collection=db.collection(collectionName);
    const result= await collection.find().toArray();
    console.log(result);
    
    res.render('list',{result});
});

app.get('/add',(req,res)=>{
    res.render('add');
})

app.get('/update',(req,res)=>{
    res.render('update');
})
app.post('/add',async(req,res)=>{
    const db= await connection();
    const collection=db.collection(collectionName);
    const result= collection.insertOne(req.body);
    if(result){
        res.redirect('/');
    }else{
        res.send('Error in adding todo');
    }
});
app.post('/update',(req,res)=>{
    res.redirect('/');
});

app.get('/delete/:id',async(req,res)=>{
    const db= await connection();
    const collection=db.collection(collectionName);
    const result= collection.deleteOne({_id:new ObjectId(req.params.id)});
    if(result){
        res.redirect('/');
        console.log("Task Deleted Successfully");
        
    }else{
        res.send('Error in deleting todo');
    }
});

app.get('/update/:id',async(req,res)=>{
      const db= await connection();
    const collection=db.collection(collectionName);
    const result= await collection.findOne({_id:new ObjectId(req.params.id)});
    
    if(result){
        res.render('update',{result});
    }else{
        res.send('Some Error in fetching data.....');
    }
    
});
app.post('/update/:id',async(req,res)=>{
    const db= await connection();
    const collection=db.collection(collectionName);
    const filter={_id:new ObjectId(req.params.id)};
    const updateData={$set:{title:req.body.title,description:req.body.description}};
    const result= await collection.updateOne(filter,updateData);
    
    if(result){
        res.redirect('/');
    }else{
        res.send('Some Error in updating.....');
    }
    
});
app.post('/multi-delete',async(req,res)=>{
    const db= await connection();
    const collection=db.collection(collectionName);
    let selectedTask=undefined;
    if(Array.isArray(req.body.selectedTask)){
        selectedTask=req.body.selectedTask.map(id=>new ObjectId(id))
    }else{
        selectedTask=[new ObjectId(req.body.selectedTask)]
    }
    
    const result= await collection.deleteMany({_id:{$in:selectedTask}});
    
    if(result){
        res.redirect('/');
        console.log("Deleted Successfully");
        
    }else{
        res.send('Some Error in deleting.....');
    }
    
    
});
app.listen(3200)