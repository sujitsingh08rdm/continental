import { Hotel } from "../models/hotel.model";

export const registerHotel = async (payload: any) => {
  const hotel = await Hotel.create(payload);
  return { message: "Hotel Registered", hotel };
};

export const updateHotel = async (hotelId: any, payload: any) => {
  const hotel = await Hotel.findByIdAndUpdate(hotelId, payload, { new: true });
  return { message: "Hotel Updated Successfully", hotel };
};

export const getOwnerHotels = async (id: string) => {
  try {
    const hotels = await Hotel.find({ owner: id }).populate(
      "owner",
      "name email",
    );

    return hotels;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const getHotels = async () => {
  try {
    const hotels = await Hotel.find().populate("owner", "name email");
    return hotels;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const searchHotelByKeyword = async (
  ownerId: string,
  keyword: string,
) => {
  try {
    const hotels = await Hotel.find({
      owner: ownerId,
      $or: [
        { hotelName: { $regex: keyword, $options: "i" } },
        { hotelAddress: { $regex: keyword, $options: "i" } },
      ],
    });
    return hotels;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const deleteHotel = async (hotelId: string) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(hotelId);
    if (!hotel) {
      throw new Error("Hotel Does Not Exist");
    }
    return { message: "Hotel Delete Successfully" };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};
