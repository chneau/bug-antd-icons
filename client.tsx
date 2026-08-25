import { PlusOutlined, SmileOutlined } from "@ant-design/icons";
import { Button, Card, Input, Space, Typography } from "antd";
import { useState } from "react";
import { createRoot } from "react-dom/client";

const { Title, Paragraph, Text } = Typography;

const App = () => {
	const [name, setName] = useState<string>("world");
	const [counter, setCounter] = useState<number>(0);

	return (
		<div style={{ padding: "48px 16px" }}>
			<Card
				title="Bun + React + Ant Design"
				style={{ maxWidth: 600, margin: "0 auto" }}
			>
				<Title level={4}>Home</Title>
				<Paragraph>
					Edit <code>client.tsx</code> and save to test HMR
				</Paragraph>
				<Paragraph>
					<Text strong>Message:</Text>
					<Text>
						Hello {name}! Current counter is {counter}.
					</Text>
				</Paragraph>
				<Space orientation="vertical" size="middle" style={{ width: "100%" }}>
					<Input
						prefix={<SmileOutlined />}
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Enter your name"
					/>
					<Button
						type="primary"
						icon={<PlusOutlined />}
						onClick={() => setCounter((c) => c + 1)}
					>
						Increment
					</Button>
				</Space>
			</Card>
		</div>
	);
};

const elem = document.getElementById("root") as Element;
if (import.meta.hot) {
	import.meta.hot.data.root ??= createRoot(elem);
	import.meta.hot.data.root.render(<App />);
} else {
	createRoot(elem).render(<App />);
}
