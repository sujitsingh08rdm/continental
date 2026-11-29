import { getHotelBookings } from "../services/booking.service";
import {
  deleteHotel,
  getHotels,
  getOwnerHotels,
  registerHotel,
} from "../services/hotel.service";
import { addRoom, deleteRoom, getOwnerRooms } from "../services/room.service";

export const functions = {
  getHotels: () => ({ type: "ALL_HOTELS" }),
  registerHotel: () => ({ type: "REGISTER_HOTEL" }),
  getHotelBookings: () => ({ type: "SHOW_ALL_BOOKINGS" }),
  deleteHotel,
  addRoom,
  deleteRoom,
};
