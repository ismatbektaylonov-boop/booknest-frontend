/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type AmenityListInput = {
  page?: number;
  pageSize?: number;
  search?: string | null | undefined;
  sort?: CatalogSort | null | undefined;
};

export type AvailableRoomTypesInput = {
  adults: number;
  checkIn: string;
  checkOut: string;
  children?: number;
  currency?: string | null | undefined;
  hotelSlug: string;
  maxPrice?: number | null | undefined;
  minPrice?: number | null | undefined;
  page?: number;
  pageSize?: number;
  roomAmenityIds?: Array<string | number> | null | undefined;
  rooms?: number;
};

export type CatalogSort =
  | 'NAME_ASC'
  | 'NAME_DESC'
  | 'NEWEST';

export type CategoryListInput = {
  page?: number;
  pageSize?: number;
  search?: string | null | undefined;
  sort?: CatalogSort | null | undefined;
};

export type CheckRoomAvailabilityInput = {
  adults: number;
  checkIn: string;
  checkOut: string;
  children?: number;
  currency?: string | null | undefined;
  hotelSlug: string;
  maxPrice?: number | null | undefined;
  minPrice?: number | null | undefined;
  roomAmenityIds?: Array<string | number> | null | undefined;
  roomTypeSlug: string;
  rooms?: number;
};

export type CityListInput = {
  countryId?: string | number | null | undefined;
  featured?: boolean | null | undefined;
  page?: number;
  pageSize?: number;
  search?: string | null | undefined;
  sort?: CatalogSort | null | undefined;
};

export type CountryListInput = {
  featured?: boolean | null | undefined;
  page?: number;
  pageSize?: number;
  search?: string | null | undefined;
  sort?: CatalogSort | null | undefined;
};

export type HotelListInput = {
  amenityIds?: Array<string | number> | null | undefined;
  categoryId?: string | number | null | undefined;
  cityId?: string | number | null | undefined;
  countryId?: string | number | null | undefined;
  featured?: boolean | null | undefined;
  page?: number;
  pageSize?: number;
  search?: string | null | undefined;
  sort?: HotelSort | null | undefined;
  stars?: number | null | undefined;
};

export type HotelSort =
  | 'NAME_ASC'
  | 'NAME_DESC'
  | 'NEWEST'
  | 'STARS_ASC'
  | 'STARS_DESC';

export type SearchGeoInput = {
  latitude: number;
  longitude: number;
  radiusKm: number;
};

export type SearchHotelsInput = {
  adults: number;
  categoryIds?: Array<string | number> | null | undefined;
  checkIn?: string | null | undefined;
  checkOut?: string | null | undefined;
  children?: number;
  cityId?: string | number | null | undefined;
  citySlug?: string | null | undefined;
  countryId?: string | number | null | undefined;
  countrySlug?: string | null | undefined;
  currency?: string | null | undefined;
  destination?: string | null | undefined;
  featured?: boolean | null | undefined;
  geo?: SearchGeoInput | null | undefined;
  hotelAmenityIds?: Array<string | number> | null | undefined;
  hotelName?: string | null | undefined;
  maxPrice?: number | null | undefined;
  minPrice?: number | null | undefined;
  page?: number;
  pageSize?: number;
  roomAmenityIds?: Array<string | number> | null | undefined;
  rooms?: number;
  sort?: SearchSort;
  stars?: Array<number> | null | undefined;
};

export type SearchSort =
  | 'DISTANCE_ASC'
  | 'NAME_ASC'
  | 'NAME_DESC'
  | 'NEWEST'
  | 'PRICE_ASC'
  | 'PRICE_DESC'
  | 'STARS_DESC';

export type SearchSuggestionsInput = {
  limit?: number;
  search: string;
};

export type RoomOfferFragment = { currency: string, currencyMinorUnits: number, nightlyPrice: number, estimatedTotalPrice: number | null, nights: number | null, rooms: number, roomType: { _id: string, roomTypeName: string, roomTypeSlug: string, roomDescription: string | null, roomMaxAdults: number, roomMaxChildren: number, roomMaxGuests: number, isDemo: boolean }, roomAmenities: Array<{ _id: string, amenityName: string, amenitySlug: string, amenityIcon: string | null }> };

export type GetAvailableRoomTypesQueryVariables = Exact<{
  input: AvailableRoomTypesInput;
}>;


export type GetAvailableRoomTypesQuery = { getAvailableRoomTypes: { page: number, pageSize: number, total: number, items: Array<{ currency: string, currencyMinorUnits: number, nightlyPrice: number, estimatedTotalPrice: number | null, nights: number | null, rooms: number, roomType: { _id: string, roomTypeName: string, roomTypeSlug: string, roomDescription: string | null, roomMaxAdults: number, roomMaxChildren: number, roomMaxGuests: number, isDemo: boolean }, roomAmenities: Array<{ _id: string, amenityName: string, amenitySlug: string, amenityIcon: string | null }> }> } };

export type CheckRoomAvailabilityQueryVariables = Exact<{
  input: CheckRoomAvailabilityInput;
}>;


export type CheckRoomAvailabilityQuery = { checkRoomAvailability: { available: boolean, isDemo: boolean, checkIn: string, checkOut: string, currency: string, estimatedTotalPrice: number | null, nightlyPrice: number | null, nights: number, rooms: number } };

export type CatalogCountryFragment = { _id: string, countryCode: string, countryCurrency: string, countryDescription: string | null, countryFeatured: boolean, countryImage: string | null, countryName: string, countrySlug: string };

export type CatalogCityFragment = { _id: string, cityDescription: string | null, cityFeatured: boolean, cityImage: string | null, cityName: string, citySlug: string, cityTimezone: string, countryId: string };

export type CatalogCategoryFragment = { _id: string, categoryDescription: string | null, categoryImage: string | null, categoryName: string, categoryOrder: number, categorySlug: string };

export type CatalogAmenityFragment = { _id: string, amenityDescription: string | null, amenityIcon: string | null, amenityName: string, amenityOrder: number, amenitySlug: string };

export type CatalogHotelFragment = { _id: string, categoryId: string, cityId: string, countryId: string, hotelDescription: string | null, hotelFeatured: boolean, hotelName: string, hotelSlug: string, hotelStars: number, hotelImages: Array<{ alt: string, isCover: boolean, sortOrder: number, url: string }> };

export type GetCountriesQueryVariables = Exact<{
  input?: CountryListInput;
}>;


export type GetCountriesQuery = { getCountries: { page: number, pageSize: number, total: number, items: Array<{ _id: string, countryCode: string, countryCurrency: string, countryDescription: string | null, countryFeatured: boolean, countryImage: string | null, countryName: string, countrySlug: string }> } };

export type GetFeaturedCountriesQueryVariables = Exact<{
  input?: CountryListInput;
}>;


export type GetFeaturedCountriesQuery = { getFeaturedCountries: { page: number, pageSize: number, total: number, items: Array<{ _id: string, countryCode: string, countryCurrency: string, countryDescription: string | null, countryFeatured: boolean, countryImage: string | null, countryName: string, countrySlug: string }> } };

export type GetCitiesQueryVariables = Exact<{
  input?: CityListInput;
}>;


export type GetCitiesQuery = { getCities: { page: number, pageSize: number, total: number, items: Array<{ _id: string, cityDescription: string | null, cityFeatured: boolean, cityImage: string | null, cityName: string, citySlug: string, cityTimezone: string, countryId: string }> } };

export type GetFeaturedCitiesQueryVariables = Exact<{
  input?: CityListInput;
}>;


export type GetFeaturedCitiesQuery = { getFeaturedCities: { page: number, pageSize: number, total: number, items: Array<{ _id: string, cityDescription: string | null, cityFeatured: boolean, cityImage: string | null, cityName: string, citySlug: string, cityTimezone: string, countryId: string }> } };

export type GetCategoriesQueryVariables = Exact<{
  input?: CategoryListInput;
}>;


export type GetCategoriesQuery = { getCategories: { page: number, pageSize: number, total: number, items: Array<{ _id: string, categoryDescription: string | null, categoryImage: string | null, categoryName: string, categoryOrder: number, categorySlug: string }> } };

export type GetAmenitiesQueryVariables = Exact<{
  input?: AmenityListInput;
}>;


export type GetAmenitiesQuery = { getAmenities: { page: number, pageSize: number, total: number, items: Array<{ _id: string, amenityDescription: string | null, amenityIcon: string | null, amenityName: string, amenityOrder: number, amenitySlug: string }> } };

export type GetHotelsQueryVariables = Exact<{
  input?: HotelListInput;
}>;


export type GetHotelsQuery = { getHotels: { page: number, pageSize: number, total: number, items: Array<{ _id: string, categoryId: string, cityId: string, countryId: string, hotelDescription: string | null, hotelFeatured: boolean, hotelName: string, hotelSlug: string, hotelStars: number, hotelImages: Array<{ alt: string, isCover: boolean, sortOrder: number, url: string }> }> } };

export type GetFeaturedHotelsQueryVariables = Exact<{
  input?: HotelListInput;
}>;


export type GetFeaturedHotelsQuery = { getFeaturedHotels: { page: number, pageSize: number, total: number, items: Array<{ _id: string, categoryId: string, cityId: string, countryId: string, hotelDescription: string | null, hotelFeatured: boolean, hotelName: string, hotelSlug: string, hotelStars: number, hotelImages: Array<{ alt: string, isCover: boolean, sortOrder: number, url: string }> }> } };

export type SearchHotelsQueryVariables = Exact<{
  input: SearchHotelsInput;
}>;


export type SearchHotelsQuery = { searchHotels: { dateAware: boolean, page: number, pageSize: number, total: number, items: Array<{ distanceKm: number | null, offerCount: number, hotel: { _id: string, categoryId: string, cityId: string, countryId: string, hotelDescription: string | null, hotelFeatured: boolean, hotelName: string, hotelSlug: string, hotelStars: number, hotelImages: Array<{ alt: string, isCover: boolean, sortOrder: number, url: string }> }, country: { _id: string, countryCode: string, countryCurrency: string, countryDescription: string | null, countryFeatured: boolean, countryImage: string | null, countryName: string, countrySlug: string }, city: { _id: string, cityDescription: string | null, cityFeatured: boolean, cityImage: string | null, cityName: string, citySlug: string, cityTimezone: string, countryId: string }, category: { _id: string, categoryDescription: string | null, categoryImage: string | null, categoryName: string, categoryOrder: number, categorySlug: string }, amenities: Array<{ _id: string, amenityDescription: string | null, amenityIcon: string | null, amenityName: string, amenityOrder: number, amenitySlug: string }>, offers: Array<{ currency: string, currencyMinorUnits: number, nightlyPrice: number, estimatedTotalPrice: number | null, nights: number | null, rooms: number, roomType: { _id: string, roomTypeName: string, roomTypeSlug: string, roomDescription: string | null, roomMaxAdults: number, roomMaxChildren: number, roomMaxGuests: number, isDemo: boolean }, roomAmenities: Array<{ _id: string, amenityName: string, amenitySlug: string, amenityIcon: string | null }> }> }> } };

export type SuggestionFragment = { _id: string, countrySlug: string | null, name: string, slug: string };

export type GetSearchSuggestionsQueryVariables = Exact<{
  input: SearchSuggestionsInput;
}>;


export type GetSearchSuggestionsQuery = { getSearchSuggestions: { cities: Array<{ _id: string, countrySlug: string | null, name: string, slug: string }>, countries: Array<{ _id: string, countrySlug: string | null, name: string, slug: string }>, hotels: Array<{ _id: string, countrySlug: string | null, name: string, slug: string }> } };

export const RoomOfferFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RoomOffer"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AvailableRoomOffer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"roomType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeName"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeSlug"}},{"kind":"Field","name":{"kind":"Name","value":"roomDescription"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxAdults"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxChildren"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxGuests"}},{"kind":"Field","name":{"kind":"Name","value":"isDemo"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roomAmenities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"currencyMinorUnits"}},{"kind":"Field","name":{"kind":"Name","value":"nightlyPrice"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedTotalPrice"}},{"kind":"Field","name":{"kind":"Name","value":"nights"}},{"kind":"Field","name":{"kind":"Name","value":"rooms"}}]}}]} as unknown as DocumentNode<RoomOfferFragment, unknown>;
export const CatalogCountryFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Country"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countryCode"}},{"kind":"Field","name":{"kind":"Name","value":"countryCurrency"}},{"kind":"Field","name":{"kind":"Name","value":"countryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"countryFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"countryImage"}},{"kind":"Field","name":{"kind":"Name","value":"countryName"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}}]}}]} as unknown as DocumentNode<CatalogCountryFragment, unknown>;
export const CatalogCityFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"City"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"cityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"cityFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"cityImage"}},{"kind":"Field","name":{"kind":"Name","value":"cityName"}},{"kind":"Field","name":{"kind":"Name","value":"citySlug"}},{"kind":"Field","name":{"kind":"Name","value":"cityTimezone"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}}]}}]} as unknown as DocumentNode<CatalogCityFragment, unknown>;
export const CatalogCategoryFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCategory"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"categoryImage"}},{"kind":"Field","name":{"kind":"Name","value":"categoryName"}},{"kind":"Field","name":{"kind":"Name","value":"categoryOrder"}},{"kind":"Field","name":{"kind":"Name","value":"categorySlug"}}]}}]} as unknown as DocumentNode<CatalogCategoryFragment, unknown>;
export const CatalogAmenityFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogAmenity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Amenity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenityOrder"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}}]}}]} as unknown as DocumentNode<CatalogAmenityFragment, unknown>;
export const CatalogHotelFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogHotel"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Hotel"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryId"}},{"kind":"Field","name":{"kind":"Name","value":"cityId"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}},{"kind":"Field","name":{"kind":"Name","value":"hotelDescription"}},{"kind":"Field","name":{"kind":"Name","value":"hotelFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"hotelImages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"isCover"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hotelName"}},{"kind":"Field","name":{"kind":"Name","value":"hotelSlug"}},{"kind":"Field","name":{"kind":"Name","value":"hotelStars"}}]}}]} as unknown as DocumentNode<CatalogHotelFragment, unknown>;
export const SuggestionFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"Suggestion"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CatalogSuggestion"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]} as unknown as DocumentNode<SuggestionFragment, unknown>;
export const GetAvailableRoomTypesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAvailableRoomTypes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AvailableRoomTypesInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAvailableRoomTypes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RoomOffer"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RoomOffer"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AvailableRoomOffer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"roomType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeName"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeSlug"}},{"kind":"Field","name":{"kind":"Name","value":"roomDescription"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxAdults"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxChildren"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxGuests"}},{"kind":"Field","name":{"kind":"Name","value":"isDemo"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roomAmenities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"currencyMinorUnits"}},{"kind":"Field","name":{"kind":"Name","value":"nightlyPrice"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedTotalPrice"}},{"kind":"Field","name":{"kind":"Name","value":"nights"}},{"kind":"Field","name":{"kind":"Name","value":"rooms"}}]}}]} as unknown as DocumentNode<GetAvailableRoomTypesQuery, GetAvailableRoomTypesQueryVariables>;
export const CheckRoomAvailabilityDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CheckRoomAvailability"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CheckRoomAvailabilityInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"checkRoomAvailability"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"available"}},{"kind":"Field","name":{"kind":"Name","value":"isDemo"}},{"kind":"Field","name":{"kind":"Name","value":"checkIn"}},{"kind":"Field","name":{"kind":"Name","value":"checkOut"}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedTotalPrice"}},{"kind":"Field","name":{"kind":"Name","value":"nightlyPrice"}},{"kind":"Field","name":{"kind":"Name","value":"nights"}},{"kind":"Field","name":{"kind":"Name","value":"rooms"}}]}}]}}]} as unknown as DocumentNode<CheckRoomAvailabilityQuery, CheckRoomAvailabilityQueryVariables>;
export const GetCountriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetCountries"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CountryListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getCountries"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCountry"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Country"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countryCode"}},{"kind":"Field","name":{"kind":"Name","value":"countryCurrency"}},{"kind":"Field","name":{"kind":"Name","value":"countryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"countryFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"countryImage"}},{"kind":"Field","name":{"kind":"Name","value":"countryName"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}}]}}]} as unknown as DocumentNode<GetCountriesQuery, GetCountriesQueryVariables>;
export const GetFeaturedCountriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetFeaturedCountries"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CountryListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getFeaturedCountries"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCountry"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Country"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countryCode"}},{"kind":"Field","name":{"kind":"Name","value":"countryCurrency"}},{"kind":"Field","name":{"kind":"Name","value":"countryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"countryFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"countryImage"}},{"kind":"Field","name":{"kind":"Name","value":"countryName"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}}]}}]} as unknown as DocumentNode<GetFeaturedCountriesQuery, GetFeaturedCountriesQueryVariables>;
export const GetCitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetCities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CityListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getCities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"City"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"cityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"cityFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"cityImage"}},{"kind":"Field","name":{"kind":"Name","value":"cityName"}},{"kind":"Field","name":{"kind":"Name","value":"citySlug"}},{"kind":"Field","name":{"kind":"Name","value":"cityTimezone"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}}]}}]} as unknown as DocumentNode<GetCitiesQuery, GetCitiesQueryVariables>;
export const GetFeaturedCitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetFeaturedCities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CityListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getFeaturedCities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"City"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"cityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"cityFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"cityImage"}},{"kind":"Field","name":{"kind":"Name","value":"cityName"}},{"kind":"Field","name":{"kind":"Name","value":"citySlug"}},{"kind":"Field","name":{"kind":"Name","value":"cityTimezone"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}}]}}]} as unknown as DocumentNode<GetFeaturedCitiesQuery, GetFeaturedCitiesQueryVariables>;
export const GetCategoriesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetCategories"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getCategories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCategory"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCategory"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"categoryImage"}},{"kind":"Field","name":{"kind":"Name","value":"categoryName"}},{"kind":"Field","name":{"kind":"Name","value":"categoryOrder"}},{"kind":"Field","name":{"kind":"Name","value":"categorySlug"}}]}}]} as unknown as DocumentNode<GetCategoriesQuery, GetCategoriesQueryVariables>;
export const GetAmenitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAmenities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AmenityListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAmenities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogAmenity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogAmenity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Amenity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenityOrder"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}}]}}]} as unknown as DocumentNode<GetAmenitiesQuery, GetAmenitiesQueryVariables>;
export const GetHotelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetHotels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"HotelListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getHotels"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogHotel"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogHotel"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Hotel"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryId"}},{"kind":"Field","name":{"kind":"Name","value":"cityId"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}},{"kind":"Field","name":{"kind":"Name","value":"hotelDescription"}},{"kind":"Field","name":{"kind":"Name","value":"hotelFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"hotelImages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"isCover"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hotelName"}},{"kind":"Field","name":{"kind":"Name","value":"hotelSlug"}},{"kind":"Field","name":{"kind":"Name","value":"hotelStars"}}]}}]} as unknown as DocumentNode<GetHotelsQuery, GetHotelsQueryVariables>;
export const GetFeaturedHotelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetFeaturedHotels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"HotelListInput"}}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getFeaturedHotels"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogHotel"}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogHotel"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Hotel"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryId"}},{"kind":"Field","name":{"kind":"Name","value":"cityId"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}},{"kind":"Field","name":{"kind":"Name","value":"hotelDescription"}},{"kind":"Field","name":{"kind":"Name","value":"hotelFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"hotelImages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"isCover"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hotelName"}},{"kind":"Field","name":{"kind":"Name","value":"hotelSlug"}},{"kind":"Field","name":{"kind":"Name","value":"hotelStars"}}]}}]} as unknown as DocumentNode<GetFeaturedHotelsQuery, GetFeaturedHotelsQueryVariables>;
export const SearchHotelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SearchHotels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SearchHotelsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"searchHotels"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dateAware"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hotel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogHotel"}}]}},{"kind":"Field","name":{"kind":"Name","value":"country"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCountry"}}]}},{"kind":"Field","name":{"kind":"Name","value":"city"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogCategory"}}]}},{"kind":"Field","name":{"kind":"Name","value":"amenities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CatalogAmenity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"distanceKm"}},{"kind":"Field","name":{"kind":"Name","value":"offerCount"}},{"kind":"Field","name":{"kind":"Name","value":"offers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"RoomOffer"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"page"}},{"kind":"Field","name":{"kind":"Name","value":"pageSize"}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogHotel"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Hotel"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryId"}},{"kind":"Field","name":{"kind":"Name","value":"cityId"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}},{"kind":"Field","name":{"kind":"Name","value":"hotelDescription"}},{"kind":"Field","name":{"kind":"Name","value":"hotelFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"hotelImages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"isCover"}},{"kind":"Field","name":{"kind":"Name","value":"sortOrder"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hotelName"}},{"kind":"Field","name":{"kind":"Name","value":"hotelSlug"}},{"kind":"Field","name":{"kind":"Name","value":"hotelStars"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCountry"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Country"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countryCode"}},{"kind":"Field","name":{"kind":"Name","value":"countryCurrency"}},{"kind":"Field","name":{"kind":"Name","value":"countryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"countryFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"countryImage"}},{"kind":"Field","name":{"kind":"Name","value":"countryName"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"City"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"cityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"cityFeatured"}},{"kind":"Field","name":{"kind":"Name","value":"cityImage"}},{"kind":"Field","name":{"kind":"Name","value":"cityName"}},{"kind":"Field","name":{"kind":"Name","value":"citySlug"}},{"kind":"Field","name":{"kind":"Name","value":"cityTimezone"}},{"kind":"Field","name":{"kind":"Name","value":"countryId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogCategory"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"categoryDescription"}},{"kind":"Field","name":{"kind":"Name","value":"categoryImage"}},{"kind":"Field","name":{"kind":"Name","value":"categoryName"}},{"kind":"Field","name":{"kind":"Name","value":"categoryOrder"}},{"kind":"Field","name":{"kind":"Name","value":"categorySlug"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogAmenity"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Amenity"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityDescription"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenityOrder"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"RoomOffer"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AvailableRoomOffer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"roomType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeName"}},{"kind":"Field","name":{"kind":"Name","value":"roomTypeSlug"}},{"kind":"Field","name":{"kind":"Name","value":"roomDescription"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxAdults"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxChildren"}},{"kind":"Field","name":{"kind":"Name","value":"roomMaxGuests"}},{"kind":"Field","name":{"kind":"Name","value":"isDemo"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roomAmenities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"amenityName"}},{"kind":"Field","name":{"kind":"Name","value":"amenitySlug"}},{"kind":"Field","name":{"kind":"Name","value":"amenityIcon"}}]}},{"kind":"Field","name":{"kind":"Name","value":"currency"}},{"kind":"Field","name":{"kind":"Name","value":"currencyMinorUnits"}},{"kind":"Field","name":{"kind":"Name","value":"nightlyPrice"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedTotalPrice"}},{"kind":"Field","name":{"kind":"Name","value":"nights"}},{"kind":"Field","name":{"kind":"Name","value":"rooms"}}]}}]} as unknown as DocumentNode<SearchHotelsQuery, SearchHotelsQueryVariables>;
export const GetSearchSuggestionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSearchSuggestions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SearchSuggestionsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getSearchSuggestions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Suggestion"}}]}},{"kind":"Field","name":{"kind":"Name","value":"countries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Suggestion"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hotels"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Suggestion"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"Suggestion"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CatalogSuggestion"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"countrySlug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]} as unknown as DocumentNode<GetSearchSuggestionsQuery, GetSearchSuggestionsQueryVariables>;