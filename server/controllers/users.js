import User from "../models/User.js";

const findFriends = (user) =>
  User.find({ _id: { $in: user.friends } }).select(
    "firstName lastName occupation location picturePath"
  );

/* READ */
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-email -password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

export const getUserFriends = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json(await findFriends(user));
  } catch (err) {
    next(err);
  }
};

/* UPDATE */
export const addRemoveFriend = async (req, res, next) => {
  try {
    const { id, friendId } = req.params;
    if (id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only change your own friends." });
    }
    if (id === friendId) {
      return res.status(400).json({ message: "You can't befriend yourself." });
    }

    const [user, friend] = await Promise.all([
      User.findById(id),
      User.findById(friendId),
    ]);
    if (!user || !friend) {
      return res.status(404).json({ message: "User not found." });
    }

    const operator = user.friends.includes(friendId) ? "$pull" : "$addToSet";
    await Promise.all([
      User.updateOne({ _id: id }, { [operator]: { friends: friendId } }),
      User.updateOne({ _id: friendId }, { [operator]: { friends: id } }),
    ]);

    res.status(200).json(await findFriends(await User.findById(id)));
  } catch (err) {
    next(err);
  }
};
