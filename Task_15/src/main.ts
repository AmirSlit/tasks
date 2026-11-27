// 1. Base Class – User
class User {
  public get password(): string {
    return this._password;
  }
  public set password(value: string) {
    this._password = value;
  }
  public get email(): string {
    return this._email;
  }
  public set email(value: string) {
    this._email = value;
  }
  private _notebooks: NoteBook[] = [];

  addNotebook(notebook: NoteBook) {
    this._notebooks.push(notebook);
  }
  getNotebooks() {
    return this._notebooks;
  }
  removeNotebook(title: string) {
    this._notebooks = this._notebooks.filter((el) => el.title !== title);
  }
  constructor(
    private _email: string,
    private _password: string,
    public id: number,
    public name: string,
    public age: number,
    protected phone: string,
  ) {
    if (this.age < 18 || this.age > 60) {
      throw new Error("The age must be between 18 => 60");
    }
  }

  displayInfo() {
    console.log(
      `The name is ${this.name} and The age is ${this.age} and The email is ${this.email} and The phone is ${this.phone}`,
    );
  }
}

// try {
//   let user1 = new User("amir@gmail.com", "4774", 123, "amir", 20, "012399494");
//   console.log(user1.displayInfo());
// } catch (error) {
//   console.log(error);
// }

// 3. Class - Note
class Note {
  constructor(
    public id: number,
    public title: string,
    public content: string,
    public userId: User, /// <reference path="" />
  ) {}

  preview() {
    return `Title is ${this.title} content is ${this.content}`;
  }
}

const user2 = new User("amir22@gmail.com", "123", 2, "amirM", 21, "0100300304");
const note1 = new Note(1, "Message1", "Hello My Name is Amir", user2);

// console.log(note1);

// 2. Inheritance – Admin User
class Admin extends User {
  constructor(
    id: number,
    name: string,
    age: number,
    phone: string,
    email: string,
    password: string,
  ) {
    super(email, password, id, name, age, phone);
  }
  manageNote(note: Note, action: "edit" | "delete", newContent?: string) {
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
const admin1 = new Admin(
  1,
  "Amir",
  22,
  "0100030349",
  "amir@gmail.com",
  "43443",
);
// console.log(admin1.manageNote(note1, "edit", "New Content"));
// console.log(note1.content);
// console.log(admin1.manageNote(note1, "delete"));

// 4. Composition– NoteBook and Notes
class NoteBook {
  private notes: Note[] = [];
  constructor(public title: string) {}

  addNote(id: number, title: string, content: string, user: User) {
    const not = new Note(id, title, content, user);
    this.notes.push(not);
  }
  getNotes() {
    return this.notes;
  }
  removeNote(id: number) {
    this.notes = this.notes.filter((el) => {
      return el.id !== id;
    });
  }
}

const noteBook1 = new NoteBook("Daily Notes");
noteBook1.addNote(2, "note1", "Hello My Name is amir", user2);
// console.log(noteBook1.getNotes());

// 5. Aggregation – User and Notebook (1 Mark)

const user1 = new User("amir@gmail.com", "4774", 123, "amir", 20, "012399494");

const noteBook2 = new NoteBook("Daily Notes");
user1.addNotebook(noteBook2);
// console.log(user1.getNotebooks().length);

// 6.Association – Note and User
const user3 = new User("amir22@gmail.com", "123", 2, "amirM", 21, "0100300304");
const note2 = new Note(1, "Message1", "Hello My Name is Amir", user3);

// 7. Generics– Data Storage
class Storage<T> {
  constructor(private items: T[] = []) {}
  addItem(item: T): void {
    this.items.push(item);
  }

  removeItem(item: T): void {
    this.items = this.items.filter((el) => el !== item);
  }

  getAllItems(): T[] {
    return this.items;
  }
}

const numbers = new Storage<number>();
numbers.addItem(10);
numbers.addItem(20);
numbers.removeItem(10);
// console.log(numbers.getAllItems());

const notes = new Storage<Note>();
notes.addItem(note1);
