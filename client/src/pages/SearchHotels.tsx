import { useState, useMemo, useEffect, useContext } from "react";
import { Search, MapPin, BedDouble } from "lucide-react";
import toast from "react-hot-toast";
import httpRequest from "../utils/httpRequest";
import ClientCatchError from "../utils/ClientCatchError";
import { debounce } from "lodash";
import { AppContext } from "../context/AppContext";

interface Room {
  _id: string;
  roomType: string;
  pricePerNight: number;
  description: string;
  images: string[];
  amenities: string;
  isAvailable: boolean;
  hotel: {
    _id: string;
    hotelName: string;
    hotelAddress: string;
  };
}

const SearchHotels = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("Conext Not Mounted");
  }
  const { navigate } = context;
  const [keyword, setKeyword] = useState("");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);

  // Search rooms by room type, hotel name or hotel location
  const searchRooms = async (value: string) => {
    if (!value.trim()) {
      setRooms([]);
      return;
    }

    try {
      setLoading(true);

      const { data } = await httpRequest.get("/api/room/search/user", {
        params: {
          keyword: value.trim(),
        },
      });

      if (data.success) {
        setRooms(data.rooms || []);
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error.message);
      ClientCatchError(error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useMemo(() => debounce(searchRooms, 500), []);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSelectRoom = (room: Room) => {
    console.log("Selected room:", room);

    // TODO: Navigate to your room details / booking page.
    navigate(`/room/${room._id}`);
    scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <BedDouble className="text-indigo-600" size={21} />
          <h2 className="text-lg font-bold text-gray-800">Find Your Stay</h2>
        </div>

        <p className="text-sm text-gray-500">
          Search hotels by name, location or room type.
        </p>
      </div>

      {/* Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          debouncedSearch.cancel();
          searchRooms(keyword);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              const value = e.target.value;

              setKeyword(value);

              if (!value.trim()) {
                debouncedSearch.cancel();
                setRooms([]);
                return;
              }

              debouncedSearch(value);
            }}
            placeholder="Hotel name, location or room type..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !keyword.trim()}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {/* Search Results */}
      {rooms.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700">
            Available Rooms ({rooms.length})
          </p>

          {rooms.map((room) => (
            <button
              type="button"
              key={room._id}
              onClick={() => handleSelectRoom(room)}
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-indigo-400 hover:bg-indigo-50"
            >
              {room.images?.length > 0 ? (
                <img
                  src={`http://localhost:8080/images/${room.images[0]}`}
                  alt={room.roomType}
                  className="h-20 w-20 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                  <BedDouble className="text-gray-400" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800">{room.roomType}</h3>

                <p className="mt-1 text-sm text-gray-600">
                  {room.hotel?.hotelName}
                </p>

                <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <MapPin size={13} />
                  <span className="truncate">{room.hotel?.hotelAddress}</span>
                </p>

                <p className="mt-1 text-sm font-semibold text-green-600">
                  ₹{room.pricePerNight} / night
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-1 text-xs ${
                  room.isAvailable
                    ? "bg-green-50 text-green-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {room.isAvailable ? "Available" : "Unavailable"}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && rooms.length === 0 && (
        <div className="py-7 text-center text-sm text-gray-500">
          Searching rooms...
        </div>
      )}

      {/* Empty State */}
      {!loading && keyword.trim() && rooms.length === 0 && (
        <div className="rounded-xl bg-gray-50 py-7 text-center">
          <Search className="mx-auto mb-2 text-gray-400" size={28} />
          <p className="text-sm text-gray-500">
            No rooms found. Try another hotel name, location or room type.
          </p>
        </div>
      )}

      {!keyword.trim() && (
        <div className="rounded-xl bg-gray-50 py-7 text-center">
          <BedDouble className="mx-auto mb-2 text-gray-400" size={28} />
          <p className="text-sm text-gray-500">
            Search for a hotel or room to get started.
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchHotels;
