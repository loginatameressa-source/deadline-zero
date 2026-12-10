# DEADLINE ZERO

**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** Mr. Nour Gaser, Mr. Omar Alaa, Ms. Mariam Khalid, Mr. Younes Zied, Mr. Mahmoud Hani


## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Fayrouz Yasser | 16006998 | T5 - Group C | karmayasser04 |
| Logaina Tamer | 16001443 | T5 - Group C | loginatameressa |
| Yassin Hedeyet | 16001354 | T5 - Group C | yassienhedayet |
| Zain Elsarky | 16001966 | T5 - Group C | zainelsarky |
| Mahmoud Elbeshawy | 16005920 | T5 - Group C | mahmoudelbeshawy |
| Ali Essam | 16008157 | T5 - Group C | aliessam14 |


## 2. The idea




DEADLINE ZERO is a web-based academic productivity and collaboration platform designed for university students worldwide. It helps students organize their academic responsibilities, manage assignments and deadlines, and break large projects into smaller, achievable tasks called missions. Students can create personal missions, track their progress, and collaborate with classmates by creating teams, assigning tasks, and monitoring project completion. The platform aims to reduce academic overwhelm, improve time management, and make working individually or in groups more organized and manageable.


## 3. Features

### 3.1 The full product



- **Mission Management:** Students can create, edit, organize, and delete academic missions with titles, descriptions, priorities, and deadlines.
- **Smart Mission Breakdown:** Students can divide large assignments into smaller tasks, set individual deadlines, and track task completion.
- **Team Collaboration:** Students can create teams, invite classmates, assign responsibilities, and manage shared academic projects.
- **Deadline Radar:** Students can view upcoming deadlines and identify urgent and overdue missions.
- **Progress Tracking:** Students can monitor completed tasks, pending work, and overall mission progress.
- **Personal Dashboard:** Students can view their daily missions, upcoming deadlines, and academic workload in one place.


### 3.2 The use cases we will build





| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|
| 1 | Registration and login | Registers with name, email and password; logs in with email and password | Their home page, with their name in the header | A User, with the password hashed |
| 2 | Mission Management | Creates, edits, and deletes academic missions with deadlines and priorities | A dashboard displaying personal missions and their details | Mission title, description, deadline, priority, and owner ID |
| 3 | Mission Breakdown | Creates, edits, and deletes smaller tasks within an academic mission | A checklist of subtasks with individual deadlines and completion status | Task title, description, mission ID, deadline, and status |
| 4 | Team Management | Creates teams, invites classmates, and manages team members | Team details, member lists, and invitation statuses | Team name, creator ID, member IDs, and invitations |
| 5 | Task Assignment | Assigns tasks to team members and updates task assignments | Assigned tasks, responsible members, and assignment details | Task ID, assigned member ID, and assignment status |
| 6 | Progress Tracking | Updates task completion status and monitors mission progress | Progress indicators showing completed and pending tasks | Task status, completion date, and mission progress |




## 4. Who owns what



| Member | Use case |
|---|---|
| Fayrouz Yasser | 1. Registration and login |
| Logaina Tamer | 2. Mission Management |
| Yassin Hedeyet | 3. Mission Breakdown |
| Zain Elsarky | 4. Team Management |
| Mahmoud Elbeshawy | 5. Task Assignment |
| Ali Essam | 6. Progress Tracking |

## 5. Data model


### User

```js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true } // stored hashed, never as plain text
});
```

### Mission

```js
const missionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  deadline: { type: Date, required: true },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium"
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" }
});
```

### Task

```js
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  mission: { type: mongoose.Schema.Types.ObjectId, ref: "Mission", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  deadline: { type: Date },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
  },
  assignmentStatus: {
    type: String,
    enum: ["Pending", "Accepted", "Rejected"],
    default: "Pending"
  },
  completionDate: { type: Date }
});
```

### Team

```js
const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  invitations: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending"
    }
  }]
});
```

## 6. Run it locally
> Leave this section as it is until Submission 2 (Thursday 10 December 2026,
> 23:59). Then fill it in: we follow these steps to run your project.


### Back end

```bash
cd backend
npm install
# create backend/.env from backend/.env.example (see the table below)
npm start
```

The API runs on http://localhost:3000.

| Variable in `.env` | What it is |
|---|---|
| `MONGODB_URI` | The connection string of your MongoDB Atlas database |
| `JWT_SECRET` | Any long random text, used to sign login tokens |
| [Any other variable] | [What it is] |

### Front end

```bash
cd frontend
npm install
npm run dev
```

The app runs on [the address `npm run dev` prints, e.g. http://localhost:5173].




## 7. Implemented Use Cases

### 7.1 Registration and Login — Fayrouz Yasser (Use Case 1)

**Description:** Implemented user registration and authentication for DEADLINE ZERO.

**Features implemented:**
- User registration using name, email, and password.
- Password hashing using bcrypt before storing users in MongoDB.
- User login using email and password.
- JWT generation upon successful registration and login.
- Protected profile endpoint (`GET /api/auth/me`) using JWT authentication.
- Duplicate email prevention.
- Invalid login credentials are rejected.
- User logout through the frontend.

**Technologies used:**
- React and Vite (frontend).
- Node.js and Express.js (backend).
- MongoDB Atlas and Mongoose (database).
- bcrypt (password hashing).
- JSON Web Token (JWT) (authentication).

**API endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in an existing user |
| GET | `/api/auth/me` | Retrieve the authenticated user's profile |

**Testing:** Registration, login, incorrect password rejection, duplicate email prevention, JWT authentication, and protected profile access were tested successfully.

### 7.4 Team Management — Zain Elsarky (Use Case 4)

**Description:** Implemented team creation, classmate invitations, team member lists, and invitation statuses for DEADLINE ZERO.

**Features implemented:**
- Create a team; the creator becomes its first member.
- Invite classmates to a team by their registered email (only the team creator can invite).
- Invitations have a status: Pending, Accepted or Rejected.
- Invited users see their pending invitations and can accept or decline them; accepting adds them to the team's members.
- A declined user can be invited again.
- Display every team the user belongs to, with its creator, members, and invitation statuses.
- Delete a team (only its creator).
- Every team route is protected with JWT authentication.

**API endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/teams` | List the teams the logged-in user is a member of |
| POST | `/api/teams` | Create a team |
| GET | `/api/teams/invitations` | List the logged-in user's pending invitations |
| POST | `/api/teams/:id/invite` | Invite a classmate by email |
| PUT | `/api/teams/:id/invitation` | Accept or reject an invitation (`{ "status": "Accepted" }` or `"Rejected"`) |
| DELETE | `/api/teams/:id` | Delete a team (creator only) |

**Testing:** Team creation, inviting by email, duplicate and unknown-email invitations, accepting and declining invitations, invitation statuses, re-inviting after a decline, creator-only permissions (403), and deleting a team were tested successfully.
