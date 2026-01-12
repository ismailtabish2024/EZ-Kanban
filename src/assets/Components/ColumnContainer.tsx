import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Column, Id, Task } from "../../types";
import DeleteIcon from "../Icons/DeleteIcon";
import { useState } from "react";
import TaskCard from "./TaskCard";

interface Props {
  column: Column;
  deleteColumn: (id: Id) => void;
  createTask: (columnId: Id) => void;
  tasks: Task[];
  deleteTask: (id: Id) => void;
  updateTask: (id: Id, content: string) => void;
}

const ColumnContainer = ({
  column,
  deleteColumn,
  createTask,
  tasks,
  deleteTask,
  updateTask,
}: Props) => {
  const [editMode, setEditMode] = useState(false);
  const [title, setTitle] = useState(column.title);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: column.id,
      data: {
        type: "column",
        column,
      },
    });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const taskIds = tasks.map((task) => task.id);

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="
          bg-gray-200 rounded-2xl p-4 m-2
          w-full sm:w-[320px] md:w-[350px]
          h-[480px] sm:h-[500px]
          border border-dashed border-gray-400 opacity-50
        "
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="
        bg-white rounded-2xl p-4
        w-full sm:w-[320px] md:w-[350px]
        h-auto sm:h-[500px]
        shadow-md border border-gray-200 hover:shadow-lg
        transition duration-300 flex flex-col
        mx-auto sm:mx-2
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        {/* Left */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="cursor-grab active:cursor-grabbing px-2 py-1 rounded-md hover:bg-gray-100 text-gray-600 font-bold"
            title="Drag column"
          >
            ⋮⋮
          </button>

          {!editMode && (
            <h2
              onClick={() => setEditMode(true)}
              className="text-base sm:text-lg font-semibold text-gray-800 truncate cursor-text"
              title="Click to edit"
            >
              {title}
            </h2>
          )}

          {editMode && (
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setEditMode(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditMode(false);
              }}
              className="w-full px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            />
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 ml-3">
          <span className="text-sm bg-gray-100 px-2 py-1 rounded-full text-gray-700 font-medium">
            {tasks.length}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteColumn(column.id);
            }}
            className="px-2 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition"
            title="Delete column"
          >
            <DeleteIcon />
          </button>
        </div>
      </div>

      {/* Tasks */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 text-black">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              deleteTask={deleteTask}
              updateTask={updateTask}
            />
          ))}
        </SortableContext>
      </div>

      {/* Footer */}
      <div className="pt-4 mt-4 border-t border-gray-200">
        <button
          onClick={() => createTask(column.id)}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          + Add Task
        </button>
      </div>
    </div>
  );
};

export default ColumnContainer;
