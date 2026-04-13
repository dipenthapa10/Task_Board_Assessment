import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const columns = ["To Do", "In Progress", "In Review", "Done"];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  const [selectedTask, setSelectedTask] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  const [userId, setUserId] = useState(null);

  // ---------------- INIT (AUTH + LOAD TASKS) ----------------
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();

      let user = data.session?.user;

      if (!user) {
        const { data: anon } = await supabase.auth.signInAnonymously();
        user = anon.user;
      }

      fetchTasks(user.id);
    };

    init();
  }, []);

  // ---------------- FETCH TASKS ----------------
  const fetchTasks = async (uid) => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
    // .eq("user_id", uid);

    if (error) {
      console.log("FETCH ERROR:", error);
    } else {
      setTasks(data || []);
    }
  };

  // ---------------- ADD TASK ----------------
  const addTask = async () => {
    if (!newTask.trim()) return;

    const { data } = await supabase.auth.getUser();

    const user = data.user;

    const { error } = await supabase.from("tasks").insert([
      {
        title: newTask,
        status: "To Do",
        user_id: user.id,
      },
    ]);

    if (error) console.log(error);

    setNewTask("");
    fetchTasks();
  };

  // ---------------- UPDATE TITLE ----------------
  const updateTaskTitle = async (id, newTitle) => {
    const { error } = await supabase
      .from("tasks")
      .update({ title: newTitle })
      .eq("id", id);

    if (error) console.log(error);

    fetchTasks(userId);
  };

  // ---------------- DRAG & DROP ----------------
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );

    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", taskId);

    if (error) console.log(error);

    fetchTasks(userId);
  };

  // ---------------- UI ----------------
  return (
    <div>
      {/* HEADER */}
      <div className="header">Task Board</div>

      {/* INPUT */}
      <div className="input-container">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Enter task..."
        />
        <button onClick={addTask}>Add Task</button>
      </div>

      {/* BOARD */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {columns.map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div
                  className="column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <div className="column-header">{col}</div>

                  {tasks
                    .filter((task) => task.status === col)
                    .map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            className="task"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => {
                              setSelectedTask(task);
                              setEditingId(task.id);
                              setEditText(task.title);
                            }}
                          >
                            {editingId === task.id ? (
                              <input
                                autoFocus
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                onBlur={() => {
                                  updateTaskTitle(task.id, editText);
                                  setEditingId(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    updateTaskTitle(task.id, editText);
                                    setEditingId(null);
                                  }
                                }}
                                style={{
                                  width: "100%",
                                  border: "none",
                                  outline: "none",
                                  fontSize: "14px",
                                }}
                              />
                            ) : (
                              <div>{task.title}</div>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* MODAL */}
      {selectedTask && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{selectedTask.title}</h2>
            <p style={{ color: "#666" }}>
              Task details go here (comments, description, etc.)
            </p>

            <button onClick={() => setSelectedTask(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}