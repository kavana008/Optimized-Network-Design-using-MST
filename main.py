from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import networkx as nx
import matplotlib.pyplot as plt
import json
import io

app = Flask(__name__)
CORS(app)

# -----------------------------
# LOGIN ROUTE
# -----------------------------
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()

    # Load users fresh from file
    try:
        with open("users.json", "r", encoding="utf-8") as f:
            users = json.load(f)
    except Exception as e:
        return jsonify({"status": "fail", "message": "Error reading users.json"}), 500

    for user in users:
        if user["username"].strip() == username and user["password"].strip() == password:
            return jsonify({"status": "success"}), 200

    return jsonify({"status": "fail"}), 401


# -----------------------------
# MST CALCULATION ROUTE
# -----------------------------
@app.route("/mst", methods=["POST"])
def calculate_mst():
    data = request.get_json()
    raw_edges = data.get("edges", [])

    edges = []

    # Validate input
    for e in raw_edges:
        if len(e) != 3:
            continue
        u, v, w = e
        try:
            w = float(w)
            edges.append([u, v, w])
        except:
            continue

    if not edges:
        return jsonify({"status": "fail", "message": "No valid edges provided"}), 400

    try:
        G = nx.Graph()
        G.add_weighted_edges_from(edges)

        mst = nx.minimum_spanning_tree(G)

        # -----------------------------
        # Plot Graph + MST + Edge Weights
        # -----------------------------
        plt.figure(figsize=(8, 6))

        pos = nx.spring_layout(G, seed=42)

        # Draw all edges
        nx.draw(
            G, pos, with_labels=True,
            node_color="skyblue", node_size=600, font_size=10,
            edge_color="gray"
        )

        # Draw MST edges in red
        nx.draw_networkx_edges(
            mst, pos, edge_color="red", width=2.5
        )

        # Add edge weights
        labels = nx.get_edge_attributes(G, "weight")
        nx.draw_networkx_edge_labels(G, pos, edge_labels=labels, font_size=9)

        # Save to memory
        img = io.BytesIO()
        plt.savefig(img, format="png")
        img.seek(0)
        plt.close()

        return send_file(img, mimetype="image/png", download_name="mst.png")

    except Exception as e:
        return jsonify({"status": "fail", "message": str(e)}), 500


# -----------------------------
# APP START
# -----------------------------
if __name__ == "__main__":
    app.run(debug=True)
