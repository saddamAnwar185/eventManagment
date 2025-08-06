import mongoose from "mongoose";

export const Connect_DB = async () => {
  mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
      console.log("Connected");
    })
    .catch((error) => console.log(error));
};
