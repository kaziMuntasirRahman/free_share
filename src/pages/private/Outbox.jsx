import { Link } from "react-router-dom";
import useGetConversation from "../../hooks/useGetConversation";
import { useContext, useMemo, useState } from "react";
import { FirebaseContext } from "../../providers/FirebaseProvider";
import Content from "../shared/Content";

const Outbox = () => {
  const { user } = useContext(FirebaseContext)
  const { conversation, isLoading } = useGetConversation()
  const outbox = conversation?.outbox || [];
  const [search, setSearch] = useState("");
  const [anonymousOnly, setAnonymousOnly] = useState(false);
  const [sort, setSort] = useState("newest");

  const getRecipientName = (message) =>
    message.isAnonymous ? 'Anonymous' : message.receiver === user?.email ? 'You' : message.receiver;

  const visibleOutbox = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = outbox.filter((message) => {
      if (anonymousOnly && !message.isAnonymous) return false;
      if (!query) return true;
      const recipient = (message.receiver || "").toLowerCase();
      const title = (message.content?.title || "").toLowerCase();
      return recipient.includes(query) || title.includes(query);
    });
    return [...filtered].sort((a, b) => {
      if (sort === "oldest") return new Date(a.content?.uploadTime || 0) - new Date(b.content?.uploadTime || 0);
      if (sort === "title") return (a.content?.title || "").localeCompare(b.content?.title || "");
      return new Date(b.content?.uploadTime || 0) - new Date(a.content?.uploadTime || 0);
    });
  }, [outbox, search, anonymousOnly, sort]);

  return (
    <div>
      <div className="overflow-x-auto">
        <div className="flex justify-around items-center max-w-4xl mb-4 mx-auto">
          <div />
          <h1 className="text-center text-2xl">Your Outbox</h1>
          <Link to='/inbox' className="hover:underline">Inbox</Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 max-w-4xl mx-auto mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by recipient or title"
            className="border border-gray-300 rounded px-3 py-2 w-64"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 bg-white"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A-Z</option>
          </select>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={anonymousOnly}
              onChange={(e) => setAnonymousOnly(e.target.checked)}
            />
            Anonymous only
          </label>
        </div>
        <table className="table table-zebra max-w-4xl mx-auto">
          {/* head */}
          <thead>
            <tr>
              <th className="text-right">#</th>
              <th className="text-center">To</th>
              <th className="text-center">Subject</th>
              <th>img</th>
            </tr>
          </thead>
          <tbody>
            {
              isLoading ?
                // Render a placeholder skeleton when loading
                <>
                  {Array(10).fill(10).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <th>{index + 1}</th>
                      <td className="flex justify-center">
                        <div className="rounded h-4 w-16 skeleton" />
                      </td>
                      <td>
                        <div className="rounded h-4 w-24 skeleton" />
                      </td>
                      <td>
                        <div className="rounded-full h-12 w-12 skeleton" />
                      </td>
                    </tr>
                  ))}
                </>
                :
                // Render actual outbox content when data is loaded
                visibleOutbox.length === 0 ?
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                      {outbox.length === 0 ? "Your outbox is empty." : "No messages match your search."}
                    </td>
                  </tr>
                  :
                  visibleOutbox.map((message, index) => (
                    <tr key={message._id || `${message.content?.title}-${index}`} className="hover:!bg-gray-300 transition-all duration-200 ease-in-out">
                      <th className="text-right">{index + 1}</th>
                      <td className="text-center">{getRecipientName(message)}</td>
                      <td className="text-center">
                        {/* The button to open modal */}
                        <label
                          htmlFor={`my_modal_${index}`}
                          className="cursor-pointer hover:underline hover:text-black">
                          {message.content?.title}
                        </label>
                      </td>
                      <td>
                        <div className="avatar">
                          <div className="mask mask-squircle skeleton h-12 w-12">
                            <label htmlFor={`my_modal_${index}`}>
                              <img src={message.content?.image} alt={message.content?.title} className="cursor-pointer" />
                            </label>
                          </div>
                        </div>
                      </td>
                      {/* Put this part before </body> tag */}
                      <input type="checkbox" id={`my_modal_${index}`} className="modal-toggle" />
                      <div className="modal" role="dialog">
                        <div className="modal-box bg-gray-300/0 shadow-none flex items-center justify-center">
                          <div className=" scale-105">
                            <Content content={message.content} />
                          </div>
                        </div>
                        <label className="modal-backdrop" htmlFor={`my_modal_${index}`}>Close</label>
                      </div>
                      {/* modal ends */}
                    </tr>
                  ))
            }

          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Outbox;
