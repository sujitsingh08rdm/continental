import { useState, useMemo, useEffect } from "react";
import { Search, MapPin, Trash2, ArrowLeft, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import httpRequest from "../../../utils/httpRequest";
import ClientCatchError from "../../../utils/ClientCatchError";
import { debounce } from "lodash";

interface Hotel {
  _id: string;
  hotelName: string;
  hotelAddress: string;
  price: number;
  rating: number;
  amenities: string;
  image?: string;
}

const DeleteHotel = () => {
  const [keyword, setKeyword] = useState("");
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Search hotels by name or location
  const searchHotels = async (value: string) => {
    if (!value.trim()) {
      setHotels([]);
      return;
    }

    try {
      setLoading(true);

      const { data } = await httpRequest.get("/api/hotel/search", {
        params: {
          keyword: value.trim(),
        },
      });

      if (data.success) {
        setHotels(data.hotels || []);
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

  // Debounced search
  const debouncedSearch = useMemo(() => debounce(searchHotels, 500), []);

  // Select hotel
  const handleSelectHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsConfirmed(false);
  };

  // Delete hotel
  const handleDeleteHotel = async () => {
    if (!selectedHotel || !isConfirmed) return;

    try {
      setDeleting(true);

      const { data } = await httpRequest.delete(
        `/api/hotel/delete/${selectedHotel._id}`,
      );

      if (data.success) {
        toast.success(data.message || "Hotel deleted successfully!");

        setHotels((prev) =>
          prev.filter((hotel) => hotel._id !== selectedHotel._id),
        );

        setSelectedHotel(null);
        setIsConfirmed(false);
        setKeyword("");
        setHotels([]);
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error.message);
      ClientCatchError(error);
    } finally {
      setDeleting(false);
    }
  };

  // Reset selection
  const resetSelection = () => {
    setSelectedHotel(null);
    setIsConfirmed(false);
  };

  // Cleanup debounce
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  return (
    <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-5">
      {/* Header */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <Trash2 className="text-red-500" size={20} />

          <h2 className="text-lg font-bold text-gray-800">Delete Hotel</h2>
        </div>

        <p className="text-sm text-gray-500">
          Search for a hotel by name or location that you want to delete.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={keyword}
          disabled={!!selectedHotel || deleting}
          onChange={(e) => {
            const value = e.target.value;

            setKeyword(value);

            if (!value.trim()) {
              debouncedSearch.cancel();
              setHotels([]);
              return;
            }

            debouncedSearch(value);
          }}
          placeholder="Hotel name or location..."
          className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-gray-100"
        />
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-center text-sm text-gray-500">Searching hotels...</p>
      )}

      {/* Search Results */}
      {!selectedHotel && hotels.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700">
            Search Results ({hotels.length})
          </p>

          {hotels.map((hotel) => (
            <button
              type="button"
              key={hotel._id}
              onClick={() => handleSelectHotel(hotel)}
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-red-300 hover:bg-red-50"
            >
              {hotel.image ? (
                <img
                  src={`http://localhost:8080/images/${hotel.image}`}
                  alt={hotel.hotelName}
                  className="h-16 w-16 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100">
                  <MapPin className="text-gray-400" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-gray-800">
                  {hotel.hotelName}
                </h3>

                <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                  <MapPin size={13} />
                  <span className="truncate">{hotel.hotelAddress}</span>
                </p>

                <p className="mt-1 text-sm font-medium text-green-600">
                  ₹{hotel.price} / night
                </p>
              </div>

              <Trash2 size={17} className="shrink-0 text-red-500" />
            </button>
          ))}
        </div>
      )}

      {/* Selected Hotel */}
      {selectedHotel && (
        <div className="space-y-4">
          {/* Selected Hotel Header */}
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <p className="text-xs text-gray-500">Selected hotel</p>

              <h3 className="font-semibold text-gray-800">
                {selectedHotel.hotelName}
              </h3>
            </div>

            <button
              type="button"
              onClick={resetSelection}
              disabled={deleting}
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
            >
              <ArrowLeft size={15} />
              Back
            </button>
          </div>

          {/* Hotel Details */}
          <div className="rounded-xl border border-gray-200 p-4 space-y-3">
            {selectedHotel.image && (
              <img
                src={`http://localhost:8080/images/${selectedHotel.image}`}
                alt={selectedHotel.hotelName}
                className="h-40 w-full rounded-lg object-cover"
              />
            )}

            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {selectedHotel.hotelName}
              </h3>

              <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                <MapPin size={14} />
                {selectedHotel.hotelAddress}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-gray-500">Price / Night</p>
                <p className="font-semibold text-gray-800">
                  ₹{selectedHotel.price}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-gray-500">Rating</p>
                <p className="font-semibold text-gray-800">
                  ⭐ {selectedHotel.rating}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">
                Amenities
              </p>
              <p className="text-sm text-gray-700">{selectedHotel.amenities}</p>
            </div>
          </div>

          {/* Delete Warning */}
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 shrink-0 text-red-600"
                size={20}
              />

              <div>
                <h4 className="font-semibold text-red-700">
                  Delete this hotel?
                </h4>

                <p className="mt-1 text-sm text-red-600">
                  This action cannot be undone. Please confirm that you want to
                  permanently delete this hotel.
                </p>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-red-700">
              <input
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                disabled={deleting}
                className="h-4 w-4 accent-red-600"
              />
              I understand, delete this hotel.
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={resetSelection}
              disabled={deleting}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDeleteHotel}
              disabled={!isConfirmed || deleting}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={15} />
              {deleting ? "Deleting..." : "Delete Hotel"}
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!selectedHotel && hotels.length === 0 && !loading && (
        <div className="rounded-xl bg-gray-50 py-7 text-center">
          <Search className="mx-auto mb-2 text-gray-400" size={28} />

          <p className="text-sm text-gray-500">Search for a hotel to delete.</p>
        </div>
      )}
    </div>
  );
};

export default DeleteHotel;
