import { useState, useMemo, useEffect } from "react";
import { Search, MapPin, Pencil, ArrowLeft, X } from "lucide-react";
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

interface HotelFormData {
  hotelName: string;
  hotelAddress: string;
  price: string;
  rating: string;
  amenities: string;
}

const EditHotel = () => {
  const [keyword, setKeyword] = useState("");
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [formData, setFormData] = useState<HotelFormData>({
    hotelName: "",
    hotelAddress: "",
    price: "",
    rating: "",
    amenities: "",
  });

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

  const debouncedSearch = useMemo(() => debounce(searchHotels, 500), []);

  // Select hotel and populate form
  const handleSelectHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel);

    setFormData({
      hotelName: hotel.hotelName,
      hotelAddress: hotel.hotelAddress,
      price: String(hotel.price),
      rating: String(hotel.rating),
      amenities: hotel.amenities,
    });
  };

  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update selected hotel
  const handleUpdateHotel = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedHotel) return;

    try {
      setUpdating(true);

      const { data } = await httpRequest.put(
        `/api/hotel/update/${selectedHotel._id}`,
        {
          ...formData,
          price: Number(formData.price),
          rating: Number(formData.rating),
        },
      );

      if (data.success) {
        toast.success("Hotel updated successfully!");

        // Update the selected hotel with the latest details
        setSelectedHotel(data.hotel);

        // Update the hotel in search results too
        setHotels((prev) =>
          prev.map((hotel) =>
            hotel._id === data.hotel._id ? data.hotel : hotel,
          ),
        );
        resetSelection();
        setKeyword("");
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error.message);
      ClientCatchError(error);
    } finally {
      setUpdating(false);
    }
  };

  const resetSelection = () => {
    setSelectedHotel(null);
  };

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  return (
    <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Pencil className="text-indigo-600" size={20} />
          <h2 className="text-lg font-bold text-gray-800">Edit Hotel</h2>
        </div>

        <p className="text-sm text-gray-500">
          Search for a hotel by name or location to update its details.
        </p>
      </div>

      {/* Search Form */}
      <form className="flex gap-2">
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
              setSelectedHotel(null);

              if (!value.trim()) {
                debouncedSearch.cancel();
                setHotels([]);
                return;
              }

              debouncedSearch(value);
            }}
            placeholder="Hotel name or location..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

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
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition hover:border-blue-400 hover:bg-blue-50"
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

              <Pencil size={17} className="shrink-0 text-indigo-600" />
            </button>
          ))}
        </div>
      )}

      {/* Edit Form */}
      {selectedHotel && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <p className="text-xs text-gray-500">Editing selected hotel</p>
              <h3 className="font-semibold text-gray-800">
                {selectedHotel.hotelName}
              </h3>
            </div>

            <button
              type="button"
              onClick={resetSelection}
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
            >
              <ArrowLeft size={15} />
              Back
            </button>
          </div>

          <form onSubmit={handleUpdateHotel} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Hotel Name
              </label>

              <input
                name="hotelName"
                value={formData.hotelName}
                onChange={handleChange}
                required
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Hotel Address
              </label>

              <input
                name="hotelAddress"
                value={formData.hotelAddress}
                onChange={handleChange}
                required
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Price / Night
                </label>

                <input
                  type="number"
                  name="price"
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Rating
                </label>

                <input
                  type="number"
                  name="rating"
                  min="0"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Amenities
              </label>

              <input
                name="amenities"
                value={formData.amenities}
                onChange={handleChange}
                placeholder="WiFi, Swimming Pool, Parking"
                required
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-4">
              <button
                type="button"
                onClick={resetSelection}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={updating}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {updating ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Empty state */}
      {!selectedHotel && hotels.length === 0 && !loading && (
        <div className="rounded-xl bg-gray-50 py-7 text-center">
          <Search className="mx-auto mb-2 text-gray-400" size={28} />
          <p className="text-sm text-gray-500">
            Search for a hotel to start editing.
          </p>
        </div>
      )}
    </div>
  );
};

export default EditHotel;
