"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class User {
    _email;
    _password;
    id;
    name;
    age;
    phone;
    get password() {
        return this._password;
    }
    set password(value) {
        this._password = value;
    }
    get email() {
        return this._email;
    }
    set email(value) {
        this._email = value;
    }
    _notebooks = [];
    addNotebook(notebook) {
        this._notebooks.push(notebook);
    }
    getNotebooks() {
        return this._notebooks;
    }
    removeNotebook(title) {
        this._notebooks = this._notebooks.filter((el) => el.title !== title);
    }
    constructor(_email, _password, id, name, age, phone) {
        this._email = _email;
        this._password = _password;
        this.id = id;
        this.name = name;
        this.age = age;
        this.phone = phone;
        if (this.age < 18 || this.age > 60) {
            throw new Error("The age must be between 18 => 60");
        }
    }
    displayInfo() {
        console.log(`The name is ${this.name} and The age is ${this.age} and The email is ${this.email} and The phone is ${this.phone}`);
    }
}
class Note {
    id;
    title;
    content;
    userId;
    constructor(id, title, content, userId) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.userId = userId;
    }
    preview() {
        return `Title is ${this.title} content is ${this.content}`;
    }
}
const user2 = new User("amir22@gmail.com", "123", 2, "amirM", 21, "0100300304");
const note1 = new Note(1, "Message1", "Hello My Name is Amir", user2);
class Admin extends User {
    constructor(id, name, age, phone, email, password) {
        super(email, password, id, name, age, phone);
    }
    manageNote(note, action, newContent) {
        if (action === "delete") {
            return `Admin ${this.name} delete Note ${note.title}`;
        }
        if (action === "edit" && newContent) {
            note.content = newContent;
            return `Admin ${this.name} edit Note ${note.title}`;
        }
        return "invalid action";
    }
}
const admin1 = new Admin(1, "Amir", 22, "0100030349", "amir@gmail.com", "43443");
class NoteBook {
    title;
    notes = [];
    constructor(title) {
        this.title = title;
    }
    addNote(id, title, content, user) {
        const not = new Note(id, title, content, user);
        this.notes.push(not);
    }
    getNotes() {
        return this.notes;
    }
    removeNote(id) {
        this.notes = this.notes.filter((el) => {
            return el.id !== id;
        });
    }
}
const noteBook1 = new NoteBook("Daily Notes");
noteBook1.addNote(2, "note1", "Hello My Name is amir", user2);
const user1 = new User("amir@gmail.com", "4774", 123, "amir", 20, "012399494");
const noteBook2 = new NoteBook("Daily Notes");
user1.addNotebook(noteBook2);
const user3 = new User("amir22@gmail.com", "123", 2, "amirM", 21, "0100300304");
const note2 = new Note(1, "Message1", "Hello My Name is Amir", user3);
class Storage {
    items;
    constructor(items = []) {
        this.items = items;
    }
    addItem(item) {
        this.items.push(item);
    }
    removeItem(item) {
        this.items = this.items.filter((el) => el !== item);
    }
    getAllItems() {
        return this.items;
    }
}
const numbers = new Storage();
numbers.addItem(10);
numbers.addItem(20);
numbers.removeItem(10);
const notes = new Storage();
notes.addItem(note1);
