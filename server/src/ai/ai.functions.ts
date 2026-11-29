import { addRoom, deleteRoom, getOwnerRooms } from "../services/room.service";

export const functions = {
  getHotels: () => ({ type: "ALL_HOTELS" }),
  registerHotel: () => ({ type: "REGISTER_HOTEL" }),
  getHotelBookings: () => ({ type: "SHOW_ALL_BOOKINGS" }),
  editHotel: () => ({ type: "EDIT_HOTEL" }),
  deleteHotel: () => ({ type: "DELETE_HOTEL" }),

  getRooms: () => ({ type: "ALL_ROOMS" }),
  createRoom: () => ({ type: "CREATE_ROOM" }),
  editRoom: () => ({ type: "EDIT_ROOM" }),
  deleteRoom: () => ({ type: "DELETE_ROOM" }),
};
