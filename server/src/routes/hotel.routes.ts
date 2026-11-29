import { Router } from "express";
import {
  deleteHotel,
  getHotels,
  getOwnerHotels,
  registerHotel,
  updateHotel,
} from "../controllers/hotel.controller";
import { AuthMiddleware, isOwner } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/multer.middleware";

const HotelRouter = Router();

HotelRouter.post(
  "/register",
  upload.single("image"),
  AuthMiddleware,
  isOwner,
  registerHotel,
);
HotelRouter.get("/get", AuthMiddleware, isOwner, getOwnerHotels);
HotelRouter.get("/get-all", getHotels);
HotelRouter.put("/update/:hotelId", AuthMiddleware, isOwner, updateHotel);
HotelRouter.delete("/delete/:hotelId", AuthMiddleware, isOwner, deleteHotel);

export default HotelRouter;
