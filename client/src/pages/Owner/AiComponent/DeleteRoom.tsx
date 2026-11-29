import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, Trash2, ArrowLeft, AlertTriangle } from "lucide-react";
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
  amenities: string[];
  isAvailable: boolean;
  images: string[];
  hotel: HotelData;
}

const DeleteRoom = () => {
  const [keyword, setKeyword] = useState("");
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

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

  const handleDelete = async () => {
    if (!selectedRoom || !isConfirmed) return;

    try {
      setDeleting(true);

      const { data } = await httpRequest.delete(
        `/api/room/delete/${selectedRoom._id}`,
      );

      toast.success(data.message || "Room deleted successfully");

      setRooms((prev) => prev.filter((room) => room._id !== selectedRoom._id));

      setSelectedRoom(null);
      setIsConfirmed(false);
    } catch (error) {
      ClientCatchError(error);
    } finally {
      setDeleting(false);
    }
  };

  const handleBack = () => {
    setSelectedRoom(null);
    setIsConfirmed(false);
  };

  return (
    <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <Trash2 className="h-5 w-5 text-red-600" />

          <h2 className="text-lg font-semibold text-gray-800">Delete Room</h2>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Search for a room using its hotel name or room type.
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
                onClick={() => setSelectedRoom(room)}
                className="flex w-full items-center justify-between rounded-lg border border-gray-200 p-4 text-left transition hover:border-red-300 hover:bg-red-50"
              >
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {room.roomType}
                  </h3>

                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {room.hotel?.hotelName || "Unknown hotel"}
                  </p>

                  <p className="text-sm text-gray-500">
                    ₹{room.pricePerNight} / night
                  </p>
                </div>

                <Trash2 className="h-4 w-4 text-red-500" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={handleBack}
            className="mb-4 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to search
          </button>

          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

              <div>
                <h3 className="font-semibold text-red-800">
                  Confirm room deletion
                </h3>

                <p className="mt-1 text-sm text-red-700">
                  You are about to delete this room. This action cannot be
                  undone.
                </p>
              </div>
            </div>
          </div>

          <div className="my-4 rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-800">
              {selectedRoom.roomType}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Hotel: {selectedRoom.hotel?.hotelName}
            </p>

            {selectedRoom.hotel?.hotelAddress && (
              <p className="text-sm text-gray-500">
                {selectedRoom.hotel.hotelAddress}
              </p>
            )}

            <p className="mt-2 text-sm text-gray-600">
              Price: ₹{selectedRoom.pricePerNight} / night
            </p>

            <p className="text-sm text-gray-600">
              Availability:{" "}
              {selectedRoom.isAvailable ? "Available" : "Unavailable"}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Images: {selectedRoom.images?.length || 0}
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={isConfirmed}
              onChange={(e) => setIsConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded"
            />
            I understand, delete this room.
          </label>

          <button
            type="button"
            onClick={handleDelete}
            disabled={!isConfirmed || deleting}
            className="mt-5 w-full rounded-lg bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete Room"}
          </button>
        </>
      )}
    </div>
  );
};

export default DeleteRoom;
