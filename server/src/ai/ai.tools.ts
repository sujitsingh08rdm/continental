export const tools = [
  // Hotels
  {
    type: "function",
    function: {
      name: "getHotels",
      description: "Get all hotels",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "registerHotel",
      description:
        "Call this function when user wants to add, create or register an hotel",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getHotelBookings",
      description:
        "Call this function when user wants to view, check or see all bookings made",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "editHotel",
      description:
        "Call this function when the hotel owner wants to edit, update, or modify an existing hotel's details. It opens an interactive hotel search and editing component.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "deleteHotel",
      description:
        "Call this function when the hotel owner wants to delete, trash, or remove an hotel. It opens an interactive hotel search and deleting component.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  // Rooms
  {
    type: "function",
    function: {
      name: "getRooms",
      description: "Get all rooms",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "createRoom",
      description:
        "Call this function when user wants to add, create or register an room",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "editRoom",
      description:
        "Call this function when the hotel owner wants to edit, update, or modify an existing room's details. It opens an interactive room search and editing component",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "deleteRoom",
      description:
        "Call this function when the hotel owner wants to delete, trash, or remove an Room. It opens an interactive room search and deleting component.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
];
