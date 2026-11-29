import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, Pencil, ArrowLeft, Building } from "lucide-react";
import debounce from "lodash/debounce";
import toast from "react-hot-toast";

import httpRequest from "../../../utils/httpRequest";
import ClientCatchError from "../../../utils/ClientCatchError";

interface HotelData {
  _id: string;
  hotelName: string;
  hotelAddress?: string;
}

interface RoomData {
  _id: string;
  roomType: string;
  pricePerNight: number;
  description: string;
  amenities: string;
  isAvailable: boolean;
  images: string[];
  hotel: HotelData;
}

interface RoomFormData {
  roomType: string;
  pricePerNight: string;
  description: string;
  amenities: string;
  isAvailable: boolean;
}

const initialForm: RoomFormData = {
  roomType: "",
  pricePerNight: "",
  description: "",
  amenities: "",
  isAvailable: true,
};

const EditRoom = () => {
  const [keyword, setKeyword] = useState("");
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);

  const [formData, setFormData] = useState<RoomFormData>(initialForm);

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Search rooms by hotel name or room type.
  const searchRooms = async (value: string) => {
    try {
      setLoading(true);

      const { data } = await httpRequest.get("/api/room/search", {
        params: {
          keyword: value,
        },
      });

      setRooms(data.rooms || []);
    } catch (error) {
      ClientCatchError(error);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search API call.
  const debouncedSearch = useMemo(
    () => debounce((value: string) => searchRooms(value), 500),
    [],
  );

  // Cancel pending search when component unmounts.
  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  const handleSearchChange = (value: string) => {
    setKeyword(value);

    if (!value.trim()) {
      debouncedSearch.cancel();
      setRooms([]);
      return;
    }

    debouncedSearch(value);
  };

  // Select a room and populate the edit form.
  const handleSelectRoom = (room: RoomData) => {
    setSelectedRoom(room);

    setFormData({
      roomType: room.roomType,
      pricePerNight: String(room.pricePerNight),
      description: room.description || "",
      amenities: room.amenities?.replace(/"/g, "") || "",
      isAvailable: room.isAvailable,
    });
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedRoom) return;

    if (!formData.roomType.trim() || Number(formData.pricePerNight) <= 0) {
      toast.error("Please enter valid room details");
      return;
    }

    try {
      setUpdating(true);

      const payload = {
        roomType: formData.roomType.trim(),
        pricePerNight: Number(formData.pricePerNight),
        description: formData.description,
        amenities: formData.amenities.trim(),
        isAvailable: formData.isAvailable,
      };

      const { data } = await httpRequest.put(
        `/api/room/update/${selectedRoom._id}`,
        payload,
      );

      toast.success(data.message || "Room updated successfully");

      // Update the room in the current search results.
      setRooms((prev) =>
        prev.map((room) =>
          room._id === selectedRoom._id
            ? {
                ...room,
                ...payload,
              }
            : room,
        ),
      );

      setSelectedRoom(null);
      setFormData(initialForm);
      setKeyword("");
      // Keep the current search keyword.
      if (keyword.trim()) {
        await searchRooms(keyword);
      }
    } catch (error) {
      ClientCatchError(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setSelectedRoom(null);
    setFormData(initialForm);
  };

  return (
    <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <Pencil className="h-5 w-5 text-blue-600" />

          <h2 className="text-lg font-semibold text-gray-800">Edit Room</h2>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Search for a room using room type.
        </p>
      </div>

      {!selectedRoom ? (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />

            <input
              value={keyword}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by hotel name or room type..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="mt-5 space-y-3">
            {loading && (
              <p className="text-center text-sm text-gray-500">
                Searching rooms...
              </p>
            )}

            {!loading && keyword.trim() && rooms.length === 0 && (
              <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500">
                No rooms found.
              </p>
            )}

            {!keyword.trim() && (
              <p className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500">
                Enter a hotel name or room type to search.
              </p>
            )}

            {rooms.map((room) => (
              <button
                key={room._id}
                type="button"
                onClick={() => handleSelectRoom(room)}
                className="flex w-full items-center justify-between rounded-lg border border-gray-200 p-4 text-left transition hover:border-blue-400 hover:bg-blue-50"
              >
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {room.roomType}
                  </h3>

                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                    <Building className="h-3.5 w-3.5" />
                    {room.hotel?.hotelName || "Unknown hotel"}
                  </p>

                  <p className="text-sm text-gray-500">
                    ₹{room.pricePerNight} / night
                  </p>
                </div>

                <Pencil className="h-4 w-4 text-blue-600" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={handleCancel}
            className="mb-4 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to search
          </button>

          <div className="mb-5 rounded-lg bg-blue-50 p-3">
            <p className="text-sm font-medium text-gray-800">
              Hotel: {selectedRoom.hotel?.hotelName}
            </p>

            <p className="text-xs text-gray-500">
              Editing: {selectedRoom.roomType}
            </p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Room Type
              </label>

              <input
                required
                value={formData.roomType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    roomType: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Price Per Night
              </label>

              <input
                required
                type="number"
                min="1"
                value={formData.pricePerNight}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    pricePerNight: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Amenities
              </label>

              <input
                value={formData.amenities}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amenities: e.target.value,
                  })
                }
                placeholder="WiFi, AC, TV, Swimming Pool"
                className="w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-xs text-gray-400">
                Separate amenities using commas.
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isAvailable: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded"
              />
              Room is available
            </label>

            {selectedRoom.images?.length > 0 && (
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-sm font-medium text-gray-700">
                  Existing images
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedRoom.images.length} image(s) attached. Images will
                  remain unchanged.
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updating ? "Updating..." : "Update Room"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default EditRoom;
