export const ACTIONS = {
  ADD_FAVOURITE: 'ADD_FAVOURITE',
  REMOVE_FAVOURITE: 'REMOVE_FAVOURITE',
};

export const favouritesReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.ADD_FAVOURITE:
      // Add photo to favourites if it's not already there
      if (state.some(fav => fav.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
      
    case ACTIONS.REMOVE_FAVOURITE:
      // Remove photo from favourites by filtering out the id
      return state.filter(photo => photo.id !== action.payload.id);
      
    default:
      return state;
  }
};
