import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useWishlist } from "../contexts/WishlistContext";
import PriceDisplay from "../components/PriceDisplay";

function SavedPage() {
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist } = useWishlist();

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#FFF7FB] px-4 py-8">
        <div className="mx-auto max-w-[1200px]">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 rounded-full border border-[#E7ECF3] bg-white px-5 py-3 font-bold text-[#24324A] hover:bg-[#FDECF3]"
          >
            ← Back
          </button>

          <div className="rounded-[30px] border border-white/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(36,50,74,0.08)]">
            <h1 className="text-3xl font-extrabold text-[#24324A]">
              My Wishlist
            </h1>

            {wishlistItems.length === 0 ? (
              <p className="mt-4 text-[#6F829A]">No saved items yet.</p>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[24px] border border-[#E7ECF3] bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-[220px] items-center justify-center rounded-[20px] bg-[#F9FCFF] p-4">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.title || "Product"}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="text-[#8CA0B8]">No image available</div>
                      )}
                    </div>

                    <h2 className="mt-4 text-xl font-bold text-[#24324A]">
                      {item.title || "Untitled Product"}
                    </h2>

                    <p className="mt-2 text-lg">
                      <PriceDisplay
                        price={item.price}
                        previousPrice={item.previousPrice}
                        currentClassName="text-lg font-extrabold text-[#24324A]"
                      />
                    </p>

                    <div className="mt-4 flex flex-col gap-3">
                      <button
                        onClick={() => navigate(`/product/${item.id}`)}
                        className="rounded-full bg-[#7CC8F8] px-5 py-3 font-bold text-white hover:bg-[#67bced]"
                      >
                        View Product
                      </button>

                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        className="rounded-full border border-[#FF6B81] bg-[#FFE6EE] px-5 py-3 font-bold text-[#D6336C]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default SavedPage;