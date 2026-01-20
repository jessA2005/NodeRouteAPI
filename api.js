const express = require('express');
const fs = require('fs')
const path = require('path')
const app = express();
const PORT = 3000;
const data_file = path.join(__dirname, 'users.json')
app.use(express.json());

function loadUsers() {
    if(fs.existsSync('users.json')) {
        const data = fs.readFileSync('users.json')
        return JSON.parse(data.toString())
    } else {
        return [];
    }
}

function saveUsers(users) {
    const json_data = JSON.stringify(users);
    fs.writeFileSync('users.json', json_data);
}

app.post('/user', (req,res) => {
    const {name, age, email} = req.body;
    const users = loadUsers();
    const isExist = users.find((user) => user.email == email)
    if (isExist) return res.send({message: "Email already exists"});
    const maxExistingId = users.length > 0 ? Math.max(...users.map(user => user.id)):0;
    const newUser = {
        id: maxExistingId+1,
        name,
        age,
        email
    }
    users.push(newUser)
    saveUsers(users);
    res.send({message: "User was added successfully"})
})

app.patch('/user/:id', (req,res) => {
    const id=parseInt(req.params.id)
    const userData = req.body;
    const users = loadUsers();
    const userIndex = users.findIndex(user => id == user.id)
    if (userIndex ==-1) return res.send({message: "User ID not found."})
    users[userIndex] = {...users[userIndex], ...userData}
    saveUsers(users);
    res.send({message: "User updated successfully"})
})

app.delete(['/user/:id', '/user'], (req, res) => {
    const id = parseInt(req.params.id) || parseInt(req.body.id);
    if (!id) return res.send({ message: "User ID is required." });
    const users = loadUsers()
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex == -1) return res.send({message: "User ID not found."})
    saveUsers(users.filter(user => id!=user.id))
    res.send({message: "User deleted successfully"});
})

app.get("/user/getByName", (req,res) => {
    const name = req.query.name;
    const users = loadUsers();
    const target = users.find(user => user.name == name);
    if (!target) return res.send({message: "User name not found."})
    res.send(target);
})

app.get("/user", (req,res) => {
    const users = loadUsers();
    res.send(users);
})

app.get("/user/filter", (req,res) => {
    const minAge = req.query.minAge;
    const users = loadUsers()
    const filtered = users.filter(user => user.age >= minAge);
    if(!filtered.length) return res.send({message: "no user found."})
    res.send(filtered);
})

app.get("/user/:id", (req,res) => {
    const id = req.params.id
    const users = loadUsers()
    const user = users.find(user => user.id == id)
    if(!user) return res.send({message: "User not found."})
    res.send(user);
})

app.listen(3000, () => {
    console.log('Server is running on port 3000');
})