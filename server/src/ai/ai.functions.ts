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

export const userFunctions = {
  getHotels: () => ({ type: "ALL_USER_HOTELS" }),
  showBookings: () => ({ type: "SHOW_USER_BOOKINGS" }),
  searchHotelOrRoom: () => ({ type: "SEARCH_USER_HOTEL_ROOM" }),
  getRooms: () => ({ type: "ALL_USER_ROOMS" }),
};
