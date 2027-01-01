package fr.nfaction;

import cpw.mods.fml.common.Mod;
import cpw.mods.fml.common.event.FMLInitializationEvent;
import cpw.mods.fml.common.eventhandler.SubscribeEvent;
import net.minecraft.client.gui.GuiMainMenu;
import net.minecraft.client.gui.GuiMultiplayer;
import net.minecraft.client.gui.GuiOptions;
import net.minecraft.client.Minecraft;
import net.minecraftforge.client.event.GuiOpenEvent;
import net.minecraftforge.common.MinecraftForge;
import org.lwjgl.opengl.Display;

@Mod(modid = "nfaction", name = "nFaction", version = "1.0", acceptableRemoteVersions = "*")
public class NFaction {
    @Mod.EventHandler
    public void init(FMLInitializationEvent event) {
        if (event.getSide().isClient()) {
            Display.setTitle("nFaction - 1.7.10");
            MinecraftForge.EVENT_BUS.register(this);
        }
    }

    @SubscribeEvent
    public void onGui(GuiOpenEvent event) {
        if (event.gui instanceof GuiMainMenu || event.gui instanceof GuiMultiplayer) {
            event.gui = new MenuNFaction();
        } else if (event.gui instanceof GuiOptions) {
            event.gui = new OptionsNFaction(Minecraft.getMinecraft().currentScreen);
        }
    }
}
