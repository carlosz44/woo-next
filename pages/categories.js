import GET_CATEGORIES_QUERY from "@queries/getCategories";
import client from "@components/ApolloClient";
import CategoriesBlock from "@components/category/CategoriesBlock";

export default function Categories({ productCategories }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-12">
      <h2 className="text-2xl mb-5 uppercase">Categorías</h2>
      <CategoriesBlock productCategories={productCategories} />
    </div>
  );
}

export async function getStaticProps() {
  let data;
  try {
    ({ data } = await client.query({
      query: GET_CATEGORIES_QUERY,
    }));
  } catch (error) {
    // Backend unavailable: render an empty list and retry on the next request.
    console.warn("Could not fetch categories:", error.message);
  }

  return {
    props: {
      productCategories: data?.productCategories?.nodes || [],
    },
    revalidate: 1,
  };
}
