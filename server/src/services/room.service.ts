import { Hotel } from "../models/hotel.model";
import { Room } from "../models/room.model";

interface RecommendHotelsParams {
  location: string;
  budget: number;
  persons: number;
  checkInDate?: string;
  checkOutDate?: string;
  roomType?: string;
  amenities?: string[];
}

export const addRoom = async (payload: any) => {
  try {
    await Room.create(payload);
    return { message: "Room Registered" };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const editRoom = async (roomId: any, payload: any) => {
  try {
    await Room.findByIdAndUpdate(roomId, payload);
    return { message: "Room updated" };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const getOwnerRooms = async (id: string) => {
  try {
    // 1. Find hotels owned by the logged-in user
    const hotels = await Hotel.find({ owner: id }).select("_id");
    const hotelIds = hotels.map((hotel: any) => hotel._id);

    // 2. Find rooms belonging to those hotels
    const ownerRooms = await Room.find({
      hotel: { $in: hotelIds },
    }).populate({
      path: "hotel",
      select: "hotelName hotelAddress rating amenities",
    });

    return ownerRooms;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const getAllRoom = async () => {
  try {
    const rooms = await Room.find()
      .populate({
        path: "hotel",
        select: "hotelName hotelAddress rating amenities owner",
        populate: { path: "owner", select: "name email" },
      })
      .exec();

    return rooms;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const searchRoomByKeyword = async (userId: string, keyword: string) => {
  try {
    const searchRegex = new RegExp(keyword.trim(), "i");

    // 1. Find hotels belonging to this owner
    const hotels = await Hotel.find({
      owner: userId,
    }).select("_id");

    const hotelIds = hotels.map((hotel) => hotel._id);

    // 2. Search rooms belonging to those hotels
    const rooms = await Room.find({
      hotel: { $in: hotelIds },
      roomType: searchRegex,
    }).populate("hotel", "hotelName");

    return rooms;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const searchRoomByKeywordUser = async (keyword: string) => {
  try {
    const searchTerms = keyword.trim().split(/\s+/);

    const rooms = await Room.aggregate([
      {
        $lookup: {
          from: Hotel.collection.name,
          localField: "hotel",
          foreignField: "_id",
          as: "hotel",
        },
      },
      {
        $unwind: "$hotel",
      },
      {
        $match: {
          $and: searchTerms.map((term) => {
            const regex = new RegExp(
              term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
              "i",
            );

            return {
              $or: [
                { roomType: regex },
                { "hotel.hotelName": regex },
                { "hotel.hotelAddress": regex },
              ],
            };
          }),
        },
      },
    ]);

    return rooms;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const deleteRoom = async (roomId: string) => {
  try {
    await Room.findByIdAndDelete(roomId);
    return { message: "Room Deleted Success" };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};
