import {
  useContext,
  useEffect,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";
import { AppContext } from "../../context/AppContext.js";
import { MapPin, Pencil, StarIcon, Trash, X } from "lucide-react";
import ClientCatchError from "../../utils/ClientCatchError.js";
import httpRequest from "../../utils/httpRequest.js";
import toast from "react-hot-toast";

const AllHotels = () => {
  const [hotelData, setHotelData] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [hotelFormData, setHotelFormData] = useState({
    hotelName: "",
    hotelAddress: "",
    rating: "",
    price: "",
    amenities: "",
  });

  const context = useContext(AppContext);
  if (!context) {
    throw new Error("Conext Not Mounted");
  }
  const { navigate } = context;

  const fetchOwnerHotels = async () => {
    try {
      const { data } = await httpRequest.get("/api/hotel/get");
      if (data.success) {
        setHotelData(data.hotels);
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error.message);
      ClientCatchError(error);
    }
  };

  const deleteHotel = async (id: string) => {
    const isConfirmed = window.confirm(
      "Are you sure you want to delete this hotel? This action cannot be undone.",
    );
    if (!isConfirmed) {
      return;
    }

    try {
      const { data } = await httpRequest.delete(`/api/hotel/delete/${id}`);
      if (data.success) {
        fetchOwnerHotels();
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error.message);
      ClientCatchError(error);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setHotelFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setHotelFormData({
      hotelName: "",
      hotelAddress: "",
      rating: "",
      price: "",
      amenities: "",
    });
    setSelectedHotel(null);
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const { data } = await httpRequest.put(
        `api/hotel/update/${selectedHotel}`,
        hotelFormData,
      );
      if (data.success) {
        toast.success("Hotel Details Updated");
        handleCancel();
        fetchOwnerHotels();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
      ClientCatchError(error);
    }
  };

  const handleEditModel = (hotel: any) => {
    setSelectedHotel(hotel._id);
    setHotelFormData({
      hotelName: hotel.hotelName,
      hotelAddress: hotel.hotelAddress,
      price: String(hotel.price),
      rating: String(hotel.rating),
      amenities: hotel.amenities,
    });
  };

  useEffect(() => {
    fetchOwnerHotels();
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header start */}
        <div className="mb-8 flex flex-col md:flex-row justify-between items-center bg-white rounded-2xl shadow-xl p-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Premium Hotels Collection
            </h1>
            <p className="text-gray-500">
              Discover exceptional Stays around the world
            </p>
          </div>
          <button
            className="bg-primary text-white px-4 py-2 hover:bg-indigo-700 rounded-md cursor-pointer"
            onClick={() => navigate("/owner/register-hotel")}
          >
            Register Hotel
          </button>
        </div>
        {/* Header end */}
        {/* Hotel Table start */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-linear-to-r from-blue-600 to-indigo-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Hotel
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Owner
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Contact Number
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Price/Night
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Amenities
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {hotelData.map((hotel: any, index: number) => (
                  <tr
                    key={hotel._id}
                    className={`hover:bg-blue-50 transition-all duration-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                  >
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <img
                            src={`http://localhost:8080/images/${hotel.image}`}
                            alt={hotel.hotelName}
                            className="w-20 h-16 rounded-xl object-cover shadow-md"
                          />
                          <div className="absolute inset-0 bg-linear-to-r from-black/10 to-transparent rounded-xl"></div>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 hover:text-blue-600 transition-colors">
                            {hotel.hotelName}
                          </h3>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                        <span className="text-gray-600 text-sm leading-relaxed">
                          {hotel.hotelAddress}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600 text-sm leading-relaxed">
                          {hotel.owner.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600 text-sm leading-relaxed">
                          +91-987654321
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <StarIcon className="text-yellow-500 fill-current" />
                        <span className="text-gray-600 text-sm leading-relaxed">
                          {hotel.rating}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-2xl font-medium text-green-600">
                        ₹{hotel.price}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities
                          .split(",")
                          .map((amenity: any, index: number) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 font-semibold rounded-full"
                            >
                              {amenity}
                            </span>
                          ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-row gap-2 items-center justify-center">
                        <button
                          onClick={() => {
                            handleEditModel(hotel);
                          }}
                          className="bg-indigo-500 text-white p-2
                          rounded-full cursor-pointer text-sm"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => deleteHotel(hotel._id)}
                          className="bg-red-500 text-sm text-white p-2 rounded-full cursor-pointer"
                        >
                          <Trash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {selectedHotel && (
        <div className="overflow-auto fixed inset-0 z-50 bg-indigo-50 opacity-99 transition-all duration-300">
          <div className="max-w-5xl mx-auto">
            <div className="mt-12  border-b flex items-center justify-between">
              <div className="p-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Edit an Hotel
                </h2>
                <p className="text-xs text-gray-600">
                  Update your hotel information
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCancel()}
                className="rounded-full p-4 hover:bg-gray-100 cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>
            <div className="py-10 flex flex-col justify-between">
              <form
                onSubmit={handleSubmit}
                className="md:p-10 p-4 space-y-5 max-w-lg"
              >
                <div className="flex flex-col gap-1 max-w-md">
                  <label
                    className="text-base font-medium"
                    htmlFor="product-name"
                  >
                    Hotel Name
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    name="hotelName"
                    value={hotelFormData.hotelName}
                    onChange={handleChange}
                    placeholder="Type here"
                    className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1 max-w-md">
                  <label
                    className="text-base font-medium"
                    htmlFor="hotel-address"
                  >
                    Hotel Address
                  </label>
                  <input
                    id="hotel-address"
                    type="text"
                    name="hotelAddress"
                    value={hotelFormData.hotelAddress}
                    onChange={handleChange}
                    placeholder="Type here"
                    className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
                    required
                  />
                </div>
                <div className="flex items-center gap-5 flex-wrap">
                  <div className="flex-1 flex flex-col gap-1 w-32">
                    <label
                      className="text-base font-medium"
                      htmlFor="hotel-rating"
                    >
                      Rating
                    </label>
                    <input
                      id="hotel-rating"
                      type="number"
                      name="rating"
                      value={hotelFormData.rating}
                      onChange={handleChange}
                      className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center gap-5 flex-wrap">
                  <div className="flex-1 flex flex-col gap-1 w-32">
                    <label
                      className="text-base font-medium"
                      htmlFor="hotel-price"
                    >
                      Price
                    </label>
                    <input
                      id="hotel-price"
                      type="number"
                      name="price"
                      value={hotelFormData.price}
                      onChange={handleChange}
                      className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 max-w-md">
                  <label
                    className="text-base font-medium"
                    htmlFor="hotel-amenities"
                  >
                    Hotel Amenities
                  </label>
                  <textarea
                    id="hotel-amenities"
                    name="amenities"
                    value={hotelFormData.amenities}
                    onChange={handleChange}
                    rows={4}
                    className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
                    placeholder="Type here"
                  ></textarea>
                </div>
                <div className="space-x-4">
                  <button className="px-5 py-2 bg-primary text-white font-medium rounded-lg">
                    Edit Details
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-5 py-2 bg-gray-400 text-white font-medium rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllHotels;
