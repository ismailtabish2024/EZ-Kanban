import { useMemo, useState } from "react";
import PlusIcon from "../Icons/PlusIcon";
import type { Column, Id, Task } from "../../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import TaskCard from "./TaskCard";

export function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>([
    { id: 1, title: "Todo" },
    { id: 2, title: "In Progress" },
    { id: 3, title: "Done" },
  ]);

  const columnsId = useMemo(() => columns.map((col) => col.id), [columns]);
  const [tasks, setTasks] = useState<Task[]>([
  { id: 101, columnId: 1, content: "Setup project with Vite + React" },
  { id: 102, columnId: 1, content: "Create Kanban UI layout" },
  { id: 103, columnId: 1, content: "Add Tailwind styling" },

  { id: 201, columnId: 2, content: "Implement Drag & Drop for columns" },
  { id: 202, columnId: 2, content: "Implement Drag & Drop for tasks" },
  { id: 203, columnId: 2, content: "Task edit mode (inline update)" },

  { id: 301, columnId: 3, content: "Fix delete task bug" },
  { id: 302, columnId: 3, content: "Add drag overlay preview" },
]);
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  return (
    <div
      className="
        min-h-screen w-full
        overflow-x-auto overflow-y-hidden
        px-3 sm:px-6 lg:px-10
        py-6
      "
    >
      <DndContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
        {/*  Columns Wrapper */}
        <div className="flex items-start gap-4 flex-nowrap min-w-max">
          {/*  Columns */}
          <SortableContext items={columnsId}>
            {columns.map((col) => (
              <ColumnContainer
                key={col.id}
                column={col}
                deleteColumn={deleteColumn}
                createTask={createTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
                tasks={tasks.filter((task) => task.columnId === col.id)}
              />
            ))}
          </SortableContext>

          {/*  Add Column Button */}
          <button
            onClick={createNewColumn}
            className="
              w-full sm:w-44 h-12
              px-4 py-2
              bg-blue-600 text-white font-medium
              rounded-lg shadow
              hover:bg-blue-700 transition duration-300
              flex items-center justify-center gap-2
              shrink-0
            "
          >
            <PlusIcon />
            Add column
          </button>
        </div>

      
        {createPortal(
          <DragOverlay>
            {activeColumn && (
              <ColumnContainer
                column={activeColumn}
                deleteColumn={() => {}}
                updateTask={updateTask}
                createTask={() => {}}
                tasks={[]}
                deleteTask={() => {}}
              />
            )}

            {activeTask && (
              <TaskCard
                task={activeTask}
                deleteTask={deleteTask}
                updateTask={updateTask}
              />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </div>
  );

  // ================== Functions ==================

  function createTask(columnId: Id) {
    const newTask: Task = {
      id: generateId(),
      columnId,
      content: `Task ${tasks.length + 1}`,
    };

    setTasks([...tasks, newTask]);
  }

  function deleteTask(id: Id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function updateTask(id: Id, content: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, content } : t)));
  }

  function createNewColumn() {
    const columnToAdd: Column = {
      id: generateId(),
      title: `column ${columns.length + 1}`,
    };

    setColumns([...columns, columnToAdd]);
  }

  function deleteColumn(id: Id) {
    setColumns((prev) => prev.filter((col) => col.id !== id));
  }

  function onDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === "column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === "task") {
      setActiveTask(event.active.data.current.task);
      return;
    }
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    setActiveColumn(null);
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (
      active.data.current?.type === "column" &&
      over.data.current?.type === "column"
    ) {
      if (activeId === overId) return;

      setColumns((columns) => {
        const oldIndex = columns.findIndex((col) => col.id === activeId);
        const newIndex = columns.findIndex((col) => col.id === overId);
        return arrayMove(columns, oldIndex, newIndex);
      });
    }

    if (active.data.current?.type === "task") {
      const activeTask = active.data.current.task as Task;

      if (over.data.current?.type === "task") {
        const overTask = over.data.current.task as Task;

        if (activeTask.columnId === overTask.columnId) {
          setTasks((tasks) => {
            const oldIndex = tasks.findIndex((task) => task.id === activeId);
            const newIndex = tasks.findIndex((task) => task.id === overId);
            return arrayMove(tasks, oldIndex, newIndex);
          });
        } else {
          setTasks((tasks) =>
            tasks.map((task) =>
              task.id === activeId
                ? { ...task, columnId: overTask.columnId }
                : task
            )
          );
        }
      } else if (over.data.current?.type === "column") {
        const overColumnId = over.data.current.column.id;

        setTasks((tasks) =>
          tasks.map((task) =>
            task.id === activeId ? { ...task, columnId: overColumnId } : task
          )
        );
      }
    }
  }

  function generateId() {
    return Math.floor(Math.random() * 1000000);
  }
}

export default KanbanBoard;
