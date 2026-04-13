import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const columns = ["todo", "in_progress", "in_review", "done"];
const columnNames = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done"
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch tasks
  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("Error:", error);
    } else {
      setTasks(data || []);
    }
    setLoading(false);
  };

  // Load tasks on start
  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async () => {
    if (!newTask.trim()) return;

    const { error } = await supabase
      .from("tasks")
      .insert([{ title: newTask, status: "todo" }]);

    if (error) {
      alert("Error: " + error.message);
    } else {
      setNewTask("");
      fetchTasks();
    }
  };

  // Handle drag and drop
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;

    // Update UI immediately
    setTasks(tasks.map(task =>
      task.id == taskId ? { ...task, status: newStatus } : task
    ));

    // Update database
    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", taskId);

    if (error) {
      console.error("Update error:", error);
      fetchTasks(); // Reload if error
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    if (!confirm("Delete this task?")) return;

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId);

    if (!error) {
      fetchTasks();
      if (selectedTask?.id == taskId) setSelectedTask(null);
    }
  };

  if (loading) {
    return <div style={{ padding: "50px", textAlign: "center" }}>Loading board...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="header">
        <h2>Task Board</h2>
      </div>

      {/* Add Task Form */}
      <div className="input-container">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Enter a new task..."
          onKeyPress={(e) => e.key === "Enter" && addTask()}
        />
        <button onClick={addTask}>+ Add Task</button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {columns.map((col) => (
            <Droppable key={col} droppableId={col}>
              {(provided, snapshot) => (
                <div
                  className={`column ${snapshot.isDraggingOver ? "dragging-over" : ""}`}
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <div className="column-header">
                    <span>{columnNames[col]}</span>
                    <span className="count">
                      {tasks.filter(t => t.status === col).length}
                    </span>
                  </div>

                  {tasks
                    .filter(task => task.status === col)
                    .map((task, index) => (
                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`task ${snapshot.isDragging ? "dragging" : ""}`}
                            onClick={() => setSelectedTask(task)}
                          >
                            <span>{task.title}</span>
                            <button
                              className="delete-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTask(task.id);
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </Draggable>
                    ))}

                  {provided.placeholder}

                  {tasks.filter(t => t.status === col).length === 0 && (
                    <div className="empty-state">Drop tasks here</div>
                  )}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedTask.title}</h3>
            <p>Status: {columnNames[selectedTask.status]}</p>
            <p>Created: {new Date(selectedTask.created_at).toLocaleString()}</p>
            <button onClick={() => setSelectedTask(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}