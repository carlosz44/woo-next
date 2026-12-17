import { isEmpty } from "lodash";
import PRODUCT_BY_CATEGORY_ID from "@queries/productByCategory";
import GET_CATEGORIES_QUERY from "@queries/getCategories";
import client from "@components/ApolloClient";
import ProductsBlock from "@components/product/ProductsBlock";

export default function Category({ categoryName, products }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-12">
      {categoryName ? (
        <h3 className="text-2xl mb-5 uppercase">{categoryName}</h3>
      ) : (
        ""
      )}
      {products?.length ? (
        <ProductsBlock products={products} />
      ) : (
        <p>No existen productos en esta categoría</p>
      )}
    </div>
  );
}

export async function getStaticProps(context) {
  const {
    params: { slug },
  } = context;

  let data;
  try {
    ({ data } = await client.query({
      query: PRODUCT_BY_CATEGORY_ID,
      variables: { slug },
    }));
  } catch (error) {
    // Backend unavailable: render an empty category and retry on the next request.
    console.warn(`Could not fetch category "${slug}":`, error.message);
  }

  return {
    props: {
      categoryName: data?.productCategory?.name || "",
      products: data?.productCategory?.products?.edges || [],
    },
    revalidate: 1,
  };
}

export async function getStaticPaths() {
  let data;
  try {
    ({ data } = await client.query({
      query: GET_CATEGORIES_QUERY,
    }));
  } catch (error) {
    // Backend unavailable at build time: pre-render no category pages.
    // They are generated on first request instead (see `fallback` below).
    console.warn("Could not fetch categories for static paths:", error.message);
  }

  const pathsData = [];

  data?.productCategories?.nodes &&
    data?.productCategories?.nodes.map((productCategory) => {
      if (!isEmpty(productCategory?.slug)) {
        pathsData.push({ params: { slug: productCategory?.slug } });
      }
    });

  return {
    paths: pathsData,
    // Pages not pre-rendered at build time are rendered on the server on
    // first request, so visitors never see an empty placeholder page.
    fallback: "blocking",
  };
}
