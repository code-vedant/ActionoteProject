import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./auth.store.js";
import todoSlice from "./todo.store.js";
import tagsSlice from "./tags.store.js";
import diarySlice from "./diary.store.js";
import notesSlice from "./notes.store.js";
import drawSlice from "./draw.store.js";
import monthlyGoalsSlice from "./monthlyGoals.store.js";

const store = configureStore({
  reducer: {
    auth: authSlice,
    todo: todoSlice,
    tags: tagsSlice,
    diary: diarySlice,
    notes: notesSlice,
    draw: drawSlice,
    monthlyGoals: monthlyGoalsSlice,
  },
});

export default store;
