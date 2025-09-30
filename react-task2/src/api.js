import axios from "axios";

export default axios.create({
  baseURL: "http://localhost:4000"   // json-server runs on port 4000
});
