import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;

export async function authMiddleware(req, res, next) {
  try {
    let token = req.headers.authorization;
    console.log(token);

    // Remove the "Bearer" at the front (ex: "Bearer ourtoken" -> "ourtoken"
    if (token) {
      token = token.split(" ").pop().trim();
    }
//check if user didn't send the token
    if (!token) {
      return res.status(401).json({ message: "No token found!" });
    }
    //verify the token and gives us the token
    const { data } = jwt.verify(token, secret);

    //create a new property on our rrquest object (req.user) with our payload value
    req.user = data;
  } catch (e) {
    return res.status(401).json({ message: "Invalid token!" });
  }
  next();
}
