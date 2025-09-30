import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../utils/api";

const backendUrl = "http://localhost:8000";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load product", err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!product) return <p className="text-center mt-10">Product not found</p>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/2">
          <img
            src={`${backendUrl}${product.images[0]?.url}`}
            alt={product.name}
            className="w-full h-96 object-cover rounded-lg shadow-md"
          />
          <div className="flex gap-2 mt-2">
            {product.images.map((img) => (
              <img
                key={img.id}
                src={`${backendUrl}${img.url}`}
                alt="thumb"
                className="w-20 h-20 object-cover rounded-lg border"
              />
            ))}
          </div>
        </div>
        <div className="w-full md:w-1/2">
          <h2 className="text-3xl font-bold">{product.name}</h2>
          <p className="text-gray-600 mt-2">{product.description}</p>
          <p className="text-lg font-semibold mt-4 text-green-600">
${product.starting_bid}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Category: {product.category}
          </p>
          <button className="mt-6 bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800">
            Place Bid
          </button>
        </div>
      </div>
    </div>
  );
}
