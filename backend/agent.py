from livekit import agents
from livekit.agents import metrics, MetricsCollectedEvent
from voice_agent.utils.report_writer import session_report
from voice_agent.utils.hardware_store_agent import HardwareStoreAgent, HardwareUserData
from voice_agent.utils.session import create_agent_session
from dotenv import load_dotenv
import logging

load_dotenv()

logger = logging.getLogger("hardware-store-agent")

async def entrypoint(ctx: agents.JobContext):
    """Main entrypoint for the hardware store voice agent"""
    await ctx.connect(auto_subscribe=agents.AutoSubscribe.SUBSCRIBE_ALL)
    await ctx.wait_for_participant()

    # Create user data for the session
    userdata = HardwareUserData()
    userdata.room = ctx.room  # Pass room reference to userdata
    
    session = create_agent_session(userdata=userdata)
    userdata.session = session

    usage_collector = metrics.UsageCollector()

    @session.on("metrics_collected")
    def _on_metrics_collected(ev: MetricsCollectedEvent):
        usage_collector.collect(ev.metrics)

    async def shutdown_callback():
        summary = usage_collector.get_summary()  # attach for later reporting if helpful
        session_report(ctx, session, summary)
    
    ctx.add_shutdown_callback(shutdown_callback)

    # Create agent with enhanced capabilities
    agent = HardwareStoreAgent()
    
    await session.start(
        room=ctx.room,
        agent=agent,
    )

    # Generate initial greeting
    await session.generate_reply()
    
if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))