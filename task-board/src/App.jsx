export default function App() {
  const columns = ["To DO", "In Progress", "In Review", "Done"];

  const tasks = [
    { id: 1, title: "Finish Assignment", status: "To Do" },
    { id: 2, title: "Learn React", status: "In Progress" },
    { id: 3, title: "Write report", status: "In Review" },

  ]
  return (
    <div className="board">
      {columns.map((col) => (
        <div className="column" key={col}>
          <h2>{col}</h2>

          {tasks
            .filter((task) => task.status === col)
            .map((task) => (
              <div className="task" key={task.id}>
                {task.title}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}