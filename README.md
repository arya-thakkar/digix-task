# DigiX Task Queue

A small REST API for managing a task queue, with a real-time WebSocket update whenever a task's status changes.

## Dependencies

- express
- mongoose
- ws
- dotenv
- nodemon (development only)

## How to Run

1. Clone the repository and navigate into the project directory:

   ```bash
   git clone https://github.com/arya-thakkar/digix-task.git
   cd digix-task
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:

   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/digix-task-queue
   ```

   Update `MONGO_URI` if using MongoDB Atlas or a different local port.

4. Make sure MongoDB is running.

5. Start the server:

   * For production (runs once):
     ```bash
     npm start
     ```
   * For development (restarts automatically on file changes):
     ```bash
     npm run dev
     ```

6. Open `http://localhost:3000` in a browser. This serves both the API and the interactive frontend (task form, status updater, and live list).

## API Endpoints

| Method | Endpoint   | Description | Request Body Example |
|--------|------------|-------------|----------------------|
| **POST** | `/tasks`     | Create a task (title required) | `{"title": "Buy groceries"}` |
| **GET**  | `/tasks`     | List all tasks (newest first) | *None* |
| **PATCH**| `/tasks/:id` | Update a task's status | `{"status": "in_progress"}` *(pending, in_progress, done)* |
| **DELETE**| `/tasks/:id`| Delete a task by ID | *None* |

## Decisions and Trade-offs

Used the `ws` library directly instead of Socket.IO to keep the real-time layer minimal, since no fallback transport was needed for this scope. Status transitions are not enforced in strict order (pending to in_progress to done); any valid status can be set directly, since the task did not require sequencing. No authentication was added, since the task queue is single-user for this exercise.

## What I Would Add Next

For a production version, I would add authentication to scope tasks per user, pagination on GET /tasks, and automated tests for the routes and validation.