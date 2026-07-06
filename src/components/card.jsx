import React, { useState, useEffect } from "react";
import { MdDelete, MdEdit } from "react-icons/md";

const Card = () => {
  const [todo, setTodo] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  const [todoList, setTodolist] = useState(() => {
    const savedTodos = localStorage.getItem("todos");
    return savedTodos ? JSON.parse(savedTodos) : [];
  });

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todoList));
  }, [todoList]);

  const addTodo = async () => {
    if (todo.trim() === "") return;

    const newTodo = {
      id: Date.now(),
      text: todo,
      time: time,
      completed: false,
      alertShown: false,
    };

    setTodolist([...todoList, newTodo]);

    setTodo("");
    setTime("");
  };

  const toggleComplete = (id) => {
    setTodolist(
      todoList.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: item.alertShown ? false : !item.completed,
            }
          : item
      )
    );
  };

  // 🔥 EDIT FIXED (BLOCK IF FINISHED)
  const editTodo = (id, text, alertShown, completed) => {
    if (alertShown || completed) {
      setMessage("❌ Editing not allowed for finished task");
      setTimeout(() => setMessage(""), 2000);
      return;
    }

    setEditId(id);
    setEditText(text);
  };

  const saveEdit = (id) => {
    setTodolist(
      todoList.map((item) =>
        item.id === id
          ? { ...item, text: editText }
          : item
      )
    );

    setEditId(null);
    setEditText("");

    setMessage("Task Updated Successfully ✅");
    setTimeout(() => setMessage(""), 2000);
  };

  const deleteTodo = (id) => {
    setTodolist(todoList.filter((item) => item.id !== id));

    setEditId(null);

    setMessage("Task Deleted Successfully 🗑️");
    setTimeout(() => setMessage(""), 2000);
  };

  // TIMER
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = new Date();

      todoList.forEach((item) => {
        if (!item.completed) {
          const targetTime = new Date();
          const [hours, minutes] = item.time.split(":");

          targetTime.setHours(hours);
          targetTime.setMinutes(minutes);
          targetTime.setSeconds(0);

          if (currentTime >= targetTime && !item.alertShown) {
            item.alertShown = true;
            setTodolist([...todoList]);
          }
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [todoList]);

  return (
    <>
      <div className="app-container">
        <h1>To-do list</h1>

        {message && (
          <div
            style={{
              backgroundColor: "green",
              color: "white",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "10px",
              textAlign: "center",
            }}
          >
            {message}
          </div>
        )}

        <h3>
          Pending Plans :
          {
            todoList.filter(
              (item) => !item.completed && !item.alertShown
            ).length
          }
        </h3>

        <div className="input-container">
          <input
            type="text"
            placeholder="Add a new task..."
            value={todo}
            onChange={(e) => setTodo(e.target.value)}
          />

          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />

          <button className="add-btn" onClick={addTodo}>
            Add
          </button>
        </div>

        <ul className="todo-list">
          {todoList.map((item) => {
            const currentTime = new Date();
            const targetTime = new Date();
            const [hours, minutes] = item.time.split(":");

            targetTime.setHours(hours);
            targetTime.setMinutes(minutes);
            targetTime.setSeconds(0);

            const diff = Math.max(
              0,
              Math.floor((targetTime - currentTime) / 60000)
            );

            return (
              <li
                key={item.id}
                style={{
                  cursor: "pointer",
                  color:
                    item.completed || item.alertShown
                      ? "gray"
                      : "black",
                  backgroundColor: "#f9fafc",
                  padding: "10px",
                  borderRadius: "10px",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    textDecoration:
                      item.completed || item.alertShown
                        ? "line-through"
                        : "none",
                  }}
                >
                  {/* INLINE EDIT ONLY IF NOT FINISHED */}
                  {editId === item.id &&
                  !item.completed &&
                  !item.alertShown ? (
                    <div style={{ display: "flex", gap: "10px" }}>
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                      />

                      <button onClick={() => saveEdit(item.id)}>
                        OK
                      </button>

                      <button
                        onClick={() => {
                          setEditId(null);
                          setEditText("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span>{item.text}</span>
                  )}

                  <small> ⏰ {item.time}</small>

                  <p>Time Left : {diff} mins</p>
                </div>

                {/* BUTTONS */}
                <div style={{ display: "flex", gap: "10px" }}>
                  {/* EDIT BUTTON (DISABLED AFTER STRIKE) */}
                  <button
                    onClick={() =>
                      editTodo(
                        item.id,
                        item.text,
                        item.alertShown,
                        item.completed
                      )
                    }
                    style={{
                      opacity:
                        item.completed || item.alertShown ? 0.4 : 1,
                      pointerEvents:
                        item.completed || item.alertShown
                          ? "none"
                          : "auto",
                      cursor:
                        item.completed || item.alertShown
                          ? "not-allowed"
                          : "pointer",
                      color: "blue",
                      background: "none",
                      border: "none",
                      fontSize: "22px",
                    }}
                  >
                    <MdEdit />
                  </button>

                  {/* DELETE ALWAYS ACTIVE */}
                  <button
                    onClick={() => deleteTodo(item.id)}
                    style={{
                      color: "red",
                      background: "none",
                      border: "none",
                      fontSize: "22px",
                    }}
                  >
                    <MdDelete />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};

export default Card;