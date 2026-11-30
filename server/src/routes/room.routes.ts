import { Router } from "express";
import { upload } from "../middlewares/multer.middleware";
import { AuthMiddleware, isOwner } from "../middlewares/auth.middleware";
import {
  addRoom,
  deleteRoom,
  editRoom,
  getAllRooms,
  getOwnerRooms,
  searchRoomByKeyword,
  searchRoomByKeywordUser,
} from "../controllers/room.controller";

const RoomRouter = Router();

RoomRouter.post(
  "/add",
  upload.array("images"),
  AuthMiddleware,
  isOwner,
  addRoom,
);
RoomRouter.put("/update/:roomId", AuthMiddleware, isOwner, editRoom);
RoomRouter.get("/get", AuthMiddleware, isOwner, getOwnerRooms);
RoomRouter.get("/search", AuthMiddleware, searchRoomByKeyword);
RoomRouter.get("/search/user", AuthMiddleware, searchRoomByKeywordUser);
RoomRouter.get("/get-all", getAllRooms);
RoomRouter.delete("/delete/:roomId", AuthMiddleware, isOwner, deleteRoom);

export default RoomRouter;
